# Project Aurora

O Aurora avisa, antes de anoitecer, quando o sinal do GPS de precisão pode tremer em 54 cidades do Brasil: todas as capitais e pelo menos uma segunda cidade por estado.

Página: https://yucavalcante.com/project-aurora/ · Noite de hoje: https://yucavalcante.com/project-aurora/hoje/

## Como funciona

- `motor/previsao.py` busca os dados do dia, mede o tremor do sinal (ROTI) e calcula a noite com uma rede neural pequena.
- `.github/workflows/previsao.yml` roda todo dia às 17h07 de Brasília e grava o resultado no ramo `dados`.
- `docs/` é o site.

Noite ruim: pelo menos 60 minutos, entre 19h e 1h, com dois ou mais satélites acima de 0,5 TECU/min.

## Quanto acerta

Em 12.874 noites fora do treino, em 48 antenas (desde setembro de 2024), a rede acertou 84 de cada 100, contra 79 do calendário. Sem os dados recentes da antena da cidade, acerta 82; nesse caso, em 11 cidades, a maioria no Sul, ela não ganha do calendário, e a página diz isso. Os números de cada cidade estão em `docs/hoje/dados/medida.json`. Depois do teste, a rede foi treinada de novo com todas as noites. A medida é do tremor do sinal, não do erro de posição de um equipamento.

Dados: IBGE (RBMC), NOAA (CORS, SWPC, GOES-19 SUVI) e NASA (OMNI). Os dados da RBMC não são redistribuídos aqui. As fontes Metamorphous e Alegreya Sans seguem a SIL Open Font License 1.1.

## In English

Aurora warns, before nightfall, when the precision GPS signal may shake in 54 Brazilian cities. On 12,874 nights kept out of training, its small neural network got 84 out of 100 right, against 79 for the time of year alone. It measures signal shaking (ROTI), not the positioning error of any device.

Contato / Contact: contato@yucavalcante.com
