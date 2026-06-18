import { describe, expect, it } from "vitest";
import { sanitizeCsvCell } from "./csv";

describe("sanitizeCsvCell", () => {
  it("neutraliza fórmula =HYPERLINK com vírgulas e aspas (vetor do threat model)", () => {
    // Entrada: o payload exato que um operador mal-intencionado cadastraria.
    // A função deve: (1) prefixar com ' para neutralizar o = como fórmula,
    //               (2) duplicar as aspas internas (RFC 4180),
    //               (3) encapsular em aspas porque o campo contém vírgula e "
    expect(sanitizeCsvCell('=HYPERLINK("http://evil","clique")')).toBe(
      '"\'=HYPERLINK(""http://evil"",""clique"")"'
    );
  });

  it("escapa vírgula e aspas em nome legítimo sem alterar o conteúdo semântico", () => {
    // Nome real de canteiro com vírgula e aspas — deve ser legível após
    // qualquer parser CSV desencapsular o campo (RFC 4180 §2.6-2.7).
    expect(sanitizeCsvCell('Canteiro, A1 "norte"')).toBe(
      '"Canteiro, A1 ""norte"""'
    );
  });

  it("preserva acentos e UTF-8 sem encapsulamento desnecessário", () => {
    // Campos sem vírgula, aspas ou quebra de linha não devem ser alterados;
    // qualquer encapsulamento extra quebraria comparações em testes de integração.
    expect(sanitizeCsvCell("Tomate São João")).toBe("Tomate São João");
  });

  it("neutraliza prefixos perigosos alternativos: +, - e @", () => {
    // Excel e LibreOffice também interpretam +, - e @ como início de fórmula.
    expect(sanitizeCsvCell("+1234")).toBe("'+1234");
    expect(sanitizeCsvCell("-1+1")).toBe("'-1+1");
    expect(sanitizeCsvCell("@SUM(A1:A10)")).toBe("'@SUM(A1:A10)");
  });

  it("trata valores limítrofes: null vira string vazia, número vira string", () => {
    // handleExport pode passar valores não-string (ids numéricos, campos opcionais null).
    expect(sanitizeCsvCell(null)).toBe("");
    expect(sanitizeCsvCell(0)).toBe("0");
    expect(sanitizeCsvCell("")).toBe("");
  });
});