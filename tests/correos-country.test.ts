// A tester. 18 Dec: "a Mexican parcel scam in Spanish was caught (10 pts), but it compared the link to correos.es (Spain)".
import { describe, expect, it } from "vitest";
import { checkMessageRules } from "@/lib/brain";

const why = (t: string) => checkMessageRules(t).reasons.join(" ");

describe("the right Correos for the country", () => {
  it.each([
    ["Correos de México: su paquete está retenido. Pague $45 MXN aquí: correos-mx-envio.info/pago", "correosdemexico.gob.mx"],
    ["Correos: paquete retenido. Pague $45 MXN: correos-envio.info/pago", "correosdemexico.gob.mx"],
    ["Correos Chile: su paquete está retenido. Pague $990 CLP: correos-envio.info/pago", "correos.cl"],
    ["Correos: su paquete no ha podido ser entregado. Pague 1,99 EUR aquí: correos-envio.info/pago", "correos.es"],
  ])("%s", (text, real) => {
    expect(checkMessageRules(text).verdict).toBe("NAUGHTY");
    expect(why(text)).toContain(real);
    if (real !== "correos.es") expect(why(text)).not.toContain("correos.es");
  });
  it("names no country when the message gives no clue", () => {
    const text = "Correos: su paquete está retenido. Pague aquí: correos-envio.info/pago";
    expect(checkMessageRules(text).verdict).toBe("NAUGHTY");
    expect(why(text)).not.toMatch(/correos\.es|correosdemexico|correos\.cl/);
  });
  it("does not flag the real Mexican site", () => {
    expect(why("Correos de México: consulte su envío en correosdemexico.gob.mx")).not.toContain("is not");
  });
});
