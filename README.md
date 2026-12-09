# Métricas de Manutenção — PCM 4.0 Dashboard

Dashboard web para cálculo e acompanhamento de indicadores de manutenção (PCM), com gráficos, histórico, anotações e exportação de relatórios.

## O que faz

- Calculadora de indicadores: MTBF, MTTR, Disponibilidade, Confiabilidade, CPMV, FMP, Cumprimento da Programação, Backlog e Taxa de Atraso
- Dashboard com gráficos: treemap de indicadores, gauge de disponibilidade (meta 85%) e waterfall de evolução
- Histórico de cálculos, com filtro, importação/exportação (JSON/CSV)
- Bloco de anotações para serviços a serem programados
- Exportação de relatório em PDF
- Documentação dos indicadores e das fórmulas dentro do próprio app

## Indicadores e fórmulas

| Indicador | Fórmula |
|---|---|
| MTBF | Tempo Total de Operação / Número de Paradas |
| MTTR | Tempo Total de Reparo / Número de Paradas |
| Disponibilidade | MTBF / (MTBF + MTTR) × 100 |
| Confiabilidade | R(t) = e^(-t/MTBF) × 100 |
| CPMV | (Custo de Manutenção / Valor do Ativo) × 100 |
| FMP | (Preventivas Realizadas / Preventivas Programadas) × 100 |
| Cumprimento da Programação | (HH Executadas / HH Planejadas) × 100 |
| Backlog | Carga Horária Total / Capacidade Semanal |
| Taxa de Atraso | (OS Atrasadas / Total de OS) × 100 |

## Tecnologias

HTML, CSS, JavaScript, Bootstrap 5, Chart.js, jsPDF — sem backend, os dados ficam no navegador (localStorage).

## Como usar

1. Abra o arquivo `index.html` no navegador, ou sirva a pasta com um servidor local.
2. Na tela de login, digite seu nome. A senha de demonstração é `12345` (apenas demonstração, sem autenticação real).
3. Preencha os dados do equipamento na aba Calculadora e clique em Calcular.
4. Acompanhe os resultados no Dashboard, no Histórico e exporte em PDF ou CSV.

## Estrutura

```
index.html   — telas de login, dashboard, calculadora, anotações, histórico, documentação e configurações
style.css    — estilos do dashboard
script.js    — cálculos, gráficos, histórico e anotações
```

## Autor

Davidson Oliveira — Analista de PCM II, MBA em Engenharia de Manutenção 4.0 (UTFPR)

- Site/portfólio: https://davidev.tec.br/
- LinkedIn: https://www.linkedin.com/in/davidson-desenvolvedor
- Instagram: https://www.instagram.com/davidson_desenvolvedor
