"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { describeJavaAttempt } from "@/lib/usability";
import { useRouter } from "next/navigation";
import type { Challenge } from "@/lib/types";
import { playGameSound, primeSound } from "@/lib/sound";
import { P00Coach } from "@/components/game/P00Coach";

const Editor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

type ExecuteResult = { output?: string; stdout?: string; outputMatches?: boolean; status?: string; statusId?: number; passed?: boolean; error?: string; feedback?: string };

export function CodeChallenge({
  challenge,
  initiallyPassed = false,
  onPassed,
}: {
  challenge: Challenge;
  initiallyPassed?: boolean;
  onPassed?: () => void;
}) {
  const router = useRouter();
  const [code, setCode] = useState(challenge.starter_code);
  const [out, setOut] = useState("Consola preparada. Ejecuta cuando tu solución esté lista.");
  const [stdout, setStdout] = useState("");
  const [status, setStatus] = useState("Pendiente de ejecutar");
  const [technicalStatus, setTechnicalStatus] = useState<number | null>(null);
  const running = useRef(false);
  const [loading, setLoading] = useState(false);
  const [passed, setPassed] = useState<boolean | null>(null);
  const [hasEverPassed, setHasEverPassed] = useState(initiallyPassed);
  const [rewardGranted, setRewardGranted] = useState(false);

  const [graderFeedback, setGraderFeedback] = useState<string | null>(null);
  const [executionState, setExecutionState] = useState<"compile" | "runtime" | "output" | "service" | "session" | "input" | "behavior" | "quota" | "locked">("output");

  async function run() {
    if (running.current || !code.trim()) return;
    running.current = true;
    primeSound();
    setLoading(true);
    setTechnicalStatus(null);
    setStdout("");
    setOut("Compilando y ejecutando en Judge0...");
    setStatus("Procesando");
    setPassed(null);
    setRewardGranted(false);
    setGraderFeedback(null);
    try {
      const response = await fetch("/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challengeId: challenge.id, sourceCode: code }),
      });
      const data = await response.json() as ExecuteResult;
      if (!response.ok) {
        setExecutionState(response.status === 401 ? "session" : response.status === 400 || response.status === 413 ? "input" : response.status === 429 ? "quota" : response.status === 403 ? "locked" : "service");
        setOut(data.error || "No se pudo completar la solicitud.");
        setStatus("Solicitud no completada");
        setPassed(false);
        playGameSound("error");
        return;
      }
      const attempt = describeJavaAttempt(data.statusId, Boolean(data.passed), data.outputMatches ?? Boolean(data.feedback));
      setExecutionState(attempt.state);
      setTechnicalStatus(data.statusId ?? null);
      const didPass = Boolean(data.passed);
      const firstPass = didPass && !hasEverPassed;
      setOut(data.output || "");
      setStdout(data.stdout ?? data.output ?? "");
      setStatus(attempt.label);
      setPassed(didPass);
      setGraderFeedback(data.feedback || null);
      if (didPass) {
        setRewardGranted(firstPass);
        setHasEverPassed(true);
        if (firstPass) onPassed?.();
        else playGameSound("review");
      } else {
        playGameSound("error");
      }
      router.refresh();
    } catch {
      playGameSound("error");
      setExecutionState("service");
      setOut("No se pudo conectar con el servicio de ejecución.");
      setStatus("Error de servicio");
      setPassed(false);
    } finally {
      running.current = false;
      setLoading(false);
    }
  }

  function editCode(value: string | undefined) {
    if (running.current || (value || "") === code) return;
    setCode(value || "");
    setPassed(null);
    setRewardGranted(false);
    setGraderFeedback(null);
    setTechnicalStatus(null);
    setStatus("Pendiente de ejecutar");
    setStdout("");
    setOut("Código modificado. Ejecuta para comprobar esta versión.");
  }

  const recovery = {
    compile: ["El código no compila", "Busca el primer error en la consola, revisa la línea indicada y vuelve a ejecutar."],
    runtime: ["La ejecución no terminó correctamente", "Consulta la consola y revisa la operación que provocó el error o el bucle que no termina."],
    output: ["La salida no coincide", "Compara la consola con el objetivo de salida. Revisa los valores, espacios y saltos de línea."],
    service: ["No pudimos ejecutar Java", "Tu código sigue en el editor. Comprueba tu conexión y vuelve a ejecutar."],
    session: ["Tu sesión ya no está activa", "Copia tu código antes de salir, vuelve a iniciar sesión y pega tu solución para ejecutarla."],
    input: ["Revisa el código enviado", "Consulta la consola. Escribe un programa válido que no supere los 20.000 caracteres y vuelve a ejecutar."],
    behavior: ["Reto aún no superado · pruebas de POO", "La salida coincide, pero revisa las clases, métodos y comportamiento solicitados."],
    quota: ["Límite de ejecuciones alcanzado", "Tu código se conserva. Espera antes de volver a ejecutar."],
    locked: ["Reto bloqueado", "Completa primero los requisitos del nivel."],
  } as const;

  return (
    <div className="boss-arena">
      <div className="boss-banner">
        <div className="boss-skull">BOSS</div>
        <div><div className="kicker">Jefe de territorio</div><h2>{challenge.title}</h2><p>{challenge.statement}</p></div>
        <div className="boss-reward"><small>RECOMPENSA</small><strong>+{challenge.xp_reward} XP</strong></div>
      </div>

      {hasEverPassed && (
        <div className="boss-review-notice">
          <span>↻</span>
          <div><strong>Jefe superado anteriormente · modo repaso</strong><p>Ya superaste este jefe. Puedes volver a programar y ejecutar; los nuevos intentos no duplican la XP.</p></div>
        </div>
      )}

      <P00Coach compact title="Antes de programar" instruction="No basta con imprimir el texto: implementa las clases y el comportamiento solicitado." steps="1. Lee el enunciado. 2. Identifica clases y métodos. 3. Completa Main.java. 4. Ejecuta código. 5. Usa la consola para corregir errores." outcome={graderFeedback || (passed === false ? recovery[executionState][1] : undefined)} />
      <div className="v7-boss-checklist"><span>01 · Diseña clases</span><span>02 · Implementa métodos</span><span>03 · Ejecuta Java</span><span>04 · Revisa pruebas</span></div>
      <div className="boss-objective"><span>OBJETIVO DE SALIDA</span><code>{challenge.expected_output}</code></div>

      <div className="editor-shell">
        <div className="editor-toolbar"><div><span /><span /><span /></div><strong>Main.java</strong><small>{status}</small></div>
        <Editor
          height="390px"
          defaultLanguage="java"
          theme="vs-dark"
          value={code}
          onChange={editCode}
          options={{ readOnly: loading, ariaLabel: "Editor de código Java", fontSize: 14, minimap: { enabled: false }, automaticLayout: true, padding: { top: 14 }, scrollBeyondLastLine: false }}
        />
      </div>

      <button className="btn boss-run" onClick={run} disabled={loading || !code.trim()}>{loading ? "ANALIZANDO MISIÓN..." : hasEverPassed ? "↻ EJECUTAR COMO REPASO" : "▶ EJECUTAR CÓDIGO JAVA"}</button>
      <div className="console-shell"><div className="console-title"><span>CONSOLA · INTENTO ACTUAL</span><small>{technicalStatus === 3 ? "Ejecución finalizada" : status}</small></div><div className="console">{out || "No se imprimió ningún resultado."}</div></div>
      {technicalStatus === 3 && <section className="v8-output-comparison" aria-label="Comparación de salida"><div><small>Salida esperada</small><pre>{challenge.expected_output}</pre></div><div><small>Salida obtenida</small><pre>{stdout || "(Sin salida)"}</pre></div><p>El programa terminó. {passed ? "Salida y comportamiento de POO correctos." : executionState === "behavior" ? "Salida correcta; faltan pruebas de POO." : "La salida no coincide con el objetivo."}</p></section>}

      <div role="status" aria-live="polite">
      {passed !== null && (
        <div className={`boss-result ${passed ? "success" : "failure"}`}>
          <div className="boss-result-icon">{passed ? "★" : "!"}</div>
          <div>
            <strong>{passed ? rewardGranted ? "JEFE DERROTADO" : "REPASO SUPERADO" : recovery[executionState][0]}</strong>
            <p>{passed ? rewardGranted ? "Tu salida y las pruebas de comportamiento de POO son correctas. ¡Jefe superado!" : "La solución sigue siendo correcta. Tu progreso se conserva y no se añade XP duplicada." : graderFeedback || recovery[executionState][1]}</p>
          </div>
          {passed && rewardGranted && <span className="xp-burst">+{challenge.xp_reward} XP</span>}
          {passed && !rewardGranted && <span className="badge">Repaso · sin XP extra</span>}
        </div>
      )}
      </div>
    </div>
  );
}
