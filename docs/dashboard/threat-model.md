# Threat Model — Dashboard

## Objetivo

Este documento complementa o threat model geral do sistema e é focado especificamente no dashboard web utilizado para visualização e gerenciamento da horta monitorada.

## Ativos Protegidos

### Dados exibidos no dashboard
- Leituras de temperatura, umidade e umidade do solo.
- Estado dos canteiros.
- Histórico de medições.
- Eventos de irrigação.

### Credenciais de acesso
- Credenciais de autenticação do usuário (caso a autenticação seja habilitada em versões futuras).
- Tokens de acesso utilizados para comunicação com APIs.

### Endpoints consumidos pelo frontend
- Endpoints de telemetria.
- Endpoints de histórico.
- Endpoints de controle de irrigação.
- Endpoints de estatísticas e agregações.

---

## Ameaças e Mitigações

### 1. Cross-Site Scripting (XSS) em nomes de canteiros

**Cenário:** Um usuário malicioso cadastra um nome de canteiro contendo código JavaScript que posteriormente é exibido na interface.

**Impacto:**
- Execução de scripts no navegador.
- Roubo de sessão.
- Manipulação da interface.

**Mitigação:**
- Uso de React/Next.js, que realiza escaping automático dos dados renderizados.
- Não utilização de `dangerouslySetInnerHTML` para exibição de dados de usuários.
- Validação de entrada utilizando schemas da aplicação.

**Status:** Mitigação implementada.

---

### 2. CSV / Formula Injection no export

**Cenário:** Um operador cadastra um nome de canteiro contendo uma fórmula como:

```text
=HYPERLINK("http://evil","clique")

Ao exportar o histórico em CSV e abrir o arquivo em Excel ou LibreOffice, a célula pode ser interpretada como fórmula e executada.

Impacto:

Execução de fórmulas maliciosas;
Abertura de links externos;
Possível exfiltração de dados;
Engenharia social.

Mitigação:

Toda célula exportada passa pela função sanitizeCsvCell();
Valores iniciados por =, +, - ou @ recebem prefixo ', impedindo execução como fórmula;
Aspas são escapadas conforme RFC 4180;
Valores contendo vírgulas, aspas ou quebras de linha são encapsulados entre aspas.

Status: Mitigação implementada.

---

## Evidências produzidas

Entrada:

```text
=HYPERLINK("http://evil","clique")

Saída no CSV:

"'=HYPERLINK(""http://evil"","clique"")"

Excel e LibreOffice exibem:

=HYPERLINK("http://evil","clique")

como texto, sem executar a fórmula.

Entrada:

Canteiro, A1 "norte"

Saída:

"Canteiro, A1 ""norte"""

Ao abrir no Excel, o valor aparece corretamente:

Canteiro, A1 "norte"

sem perda de vírgulas, aspas ou acentuação.

Observação: não é necessário alterar frontend/lib/validation.ts, pois a vulnerabilidade está na exportação do CSV, não no cadastro. A validação atual pode permanecer como está.

---

### 3. Exposição de credenciais ou informações sensíveis em logs do frontend

**Cenário:** Informações de configuração do ESP32, tokens ou credenciais são registradas em logs acessíveis pelo navegador.

**Impacto:**
- Vazamento de credenciais.
- Acesso não autorizado à infraestrutura.

**Mitigação:**
- Não armazenar credenciais do dispositivo no frontend.
- Não registrar segredos em logs do navegador.
- Utilizar variáveis de ambiente apenas para informações públicas quando necessário.

**Status:** Mitigação implementada.

---

### 4. Dados em trânsito sem TLS

**Cenário:** Comunicação entre dashboard e API realizada via HTTP sem criptografia.

**Impacto:**
- Interceptação de tráfego.
- Vazamento de dados.
- Manipulação das respostas da API.

**Mitigação:**
- Exigir HTTPS em ambientes de produção.
- Configurar certificados TLS no ambiente de hospedagem.
- Bloquear endpoints inseguros durante o deploy.

**Status:** Dívida técnica registrada para ambiente acadêmico/local. Em produção o uso de TLS é obrigatório.

---

### 5. Injeção em filtros e parâmetros enviados à API

**Cenário:** Um usuário manipula filtros, parâmetros ou identificadores enviados para endpoints do backend.

**Impacto:**
- Consultas indevidas.
- Exposição de informações.
- Possíveis falhas de processamento.

**Mitigação:**
- Validação de parâmetros no backend.
- Uso de tipagem forte e validação de entrada.
- Rejeição de dados fora do formato esperado.

**Status:** Mitigação parcialmente implementada. Deve ser reforçada na API definitiva.

---

## Evidência de Scanning de Dependências (SCA)

### Ferramenta

- npm audit

### Procedimento

Executar na pasta `frontend`:

```bash
npm audit
```

ou

```bash
pnpm audit
```

---

### . CSV / Formula Injection no export

**Cenário:** Um operador cadastra um nome de canteiro contendo uma fórmula como:

```text
=HYPERLINK("http://evil","clique")

Ao exportar o histórico em CSV e abrir o arquivo em Excel ou LibreOffice, a célula pode ser interpretada como fórmula e executada.

Impacto:

Execução de fórmulas maliciosas;
Abertura de links externos;
Possível exfiltração de dados;
Engenharia social.

Mitigação:

Toda célula exportada passa pela função sanitizeCsvCell();
Valores iniciados por =, +, - ou @ recebem prefixo ', impedindo execução como fórmula;
Aspas são escapadas conforme RFC 4180;
Valores contendo vírgulas, aspas ou quebras de linha são encapsulados entre aspas.

Status: Mitigação implementada.


---

## Evidências produzidas

Entrada:

```text
=HYPERLINK("http://evil","clique")

Saída no CSV:

"'=HYPERLINK(""http://evil"","clique"")"

Excel e LibreOffice exibem:

=HYPERLINK("http://evil","clique")

como texto, sem executar a fórmula.

Entrada:

Canteiro, A1 "norte"

Saída:

"Canteiro, A1 ""norte"""

Ao abrir no Excel, o valor aparece corretamente:

Canteiro, A1 "norte"

sem perda de vírgulas, aspas ou acentuação.

Observação: não é necessário alterar frontend/lib/validation.ts, pois a vulnerabilidade está na exportação do CSV, não no cadastro. A validação atual pode permanecer como está.

### Evidência desta release

A evidência deve ser atualizada a cada release e anexada abaixo:

```text
[Inserir saída do npm audit ou print da execução]
```

Exemplo de evidência aceita:
- Captura de tela do terminal executando `npm audit`.
- Relatório exportado do Dependabot.
- Relatório de ferramenta SCA equivalente.

## Riscos Residuais

- Ausência de autenticação e autorização completas no dashboard atual.
- Dependência de configuração correta de HTTPS no ambiente de hospedagem.
- Necessidade de validações adicionais quando houver integração com API real.
