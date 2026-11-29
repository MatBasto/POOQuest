import { describe, expect, it } from "vitest";
import { describeJavaAttempt, firstSequenceError, starsLabel, xpMissing } from "../../lib/usability";
import { levelUnlocked } from "../../lib/gamification";
describe("regresiones v8 de usabilidad", () => {
 it("no confunde ejecución aceptada con reto aprobado", () => { expect(describeJavaAttempt(3,false).label).toBe("Salida incorrecta"); expect(describeJavaAttempt(3,false,"Falta clase").state).toBe("behavior"); expect(describeJavaAttempt(3,true).label).toBe("Reto superado"); });
 it("traduce errores de compilación y ejecución", () => {expect(describeJavaAttempt(6,false).state).toBe("compile"); expect(describeJavaAttempt(5,false).state).toBe("runtime");});
 it("localiza el primer error sin cambiar la secuencia",()=>{expect(firstSequenceError(["a","b","d","c"],["a","b","c","d"])).toBe(2);expect(firstSequenceError(["a","b"],["a","b"])).toBe(-1);expect(firstSequenceError(["a"],["a","b"])).toBe(1);});
 it("muestra el requisito real de XP",()=>{expect(xpMissing(450,420)).toBe(30);expect(levelUnlocked(450,420)).toBe(false);expect(xpMissing(450,450)).toBe(0);expect(levelUnlocked(450,450)).toBe(true);});
 it("no inventa estrellas por completar",()=>{expect(starsLabel(2)).toBe("2 de 3 estrellas");expect(starsLabel(0)).toBe("Sin puntuación registrada");});
});
