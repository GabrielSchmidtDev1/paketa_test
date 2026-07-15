# Menu API — Desafio Base39

Serviço para gestão de menus de um site corporativo, com **aninhamento infinito**
de itens e sub-itens. Cada item é um registro único e independente no banco; a
árvore completa é reconstruída na consulta.

> Node.js + TypeScript +
> Express + MongoDB, sob uma arquitetura em camadas (Ports & Adapters enxuto).

---

## Stack

| Camada | Tecnologia |
| --- | --- |
| Runtime | Node.js 20 |
| Linguagem | TypeScript (modo `strict`) |
| HTTP | Express 4 |
| Persistência | MongoDB 7 + Mongoose 8 |
| Validação | Zod |
| Testes | Jest + Supertest + mongodb-memory-server |
| Qualidade | ESLint + Prettier |
| Entrega | Docker + Docker Compose (multi-stage) |

---

## Como executar

### Opção 1 — Docker Compose (recomendada)

Sobe a API e o MongoDB juntos, com uma única linha:

```bash
docker compose up -d --build
```

- API: `http://localhost:3000`
- Health check: `GET http://localhost:3000/health`

```bash
docker compose logs -f api    # acompanhar logs
docker compose down           # parar tudo
docker compose down -v        # parar e zerar os dados do Mongo
```

### Opção 2 — Local (dev)

Requer um MongoDB acessível. É possível subir só o banco via Docker:

```bash
docker compose up -d mongo
cp .env.example .env          # ajuste MONGODB_URI se necessário
npm install
npm run dev                   # hot-reload com tsx
```

### Variáveis de ambiente

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `PORT` | `3000` | Porta HTTP |
| `MONGODB_URI` | `mongodb://localhost:27017/menu` | String de conexão |
| `NODE_ENV` | `development` | Ambiente de execução |

---

## Endpoints

Base: `/api/v1/menu`

### `POST /api/v1/menu` — Criar item → `201`

Body:

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `name` | String | sim | Nome do item (único). |
| `relatedId` | Number | não | Id do item pai. Ausente = item raiz. |

```bash
curl -X POST http://localhost:3000/api/v1/menu \
  -H "Content-Type: application/json" \
  -d '{ "name": "Eletrodomésticos" }'
# 201 → { "id": "1" }

curl -X POST http://localhost:3000/api/v1/menu \
  -H "Content-Type: application/json" \
  -d '{ "name": "Televisores", "relatedId": 1 }'
# 201 → { "id": "2" }
```

### `DELETE /api/v1/menu/:id` — Excluir item → `200`

Remove o item **e toda a sua subárvore** (exclusão em cascata).

```bash
curl -X DELETE http://localhost:3000/api/v1/menu/1
# 200 → { "id": "1" }
```

### `GET /api/v1/menu` — Consultar menu → `200`

Retorna a árvore completa. `submenus` é omitido em nós folha.

```bash
curl http://localhost:3000/api/v1/menu
```

```json
[
  {
    "id": "1",
    "name": "Eletrodomésticos",
    "submenus": [
      {
        "id": "2",
        "name": "Televisores",
        "submenus": [{ "id": "3", "name": "LCD" }]
      }
    ]
  }
]
```

### Respostas de erro

Todas seguem o envelope `{ error, message, details? }`.

| Situação | Status | `error` |
| --- | --- | --- |
| Body/param inválido | `422` | `ValidationError` |
| `relatedId` inexistente | `422` | `ParentNotFoundError` |
| `name` duplicado | `409` | `DuplicateNameError` |
| Item inexistente (delete) | `404` | `MenuItemNotFoundError` |
| Rota desconhecida | `404` | `NotFound` |

---

## Testes

```bash
npm test              # unit + integração
npm run test:coverage # com cobertura
```

- **Unitários** — funções puras de hierarquia e casos de uso, com repositório
  fake em memória (sem banco).
- **Integração** — repositório Mongoose e endpoints HTTP ponta a ponta contra um
  MongoDB efêmero (`mongodb-memory-server`), incluindo a reconstrução do exemplo
  do enunciado.

---

## Arquitetura

Camadas com regra de dependência apontando para dentro — só o `Domain` não
depende de ninguém. O acoplamento ao Express e ao Mongoose fica confinado nas
bordas.

```
Framework/HTTP  ─┐
Infrastructure  ─┼─►  Application  ─►  Domain
   (adapters)    │     (use cases)      (regra pura)
```

```
src/
  Domain/          Entidade, contrato do repositório, erros, hierarquia (funções puras)
  Application/     Casos de uso: CreateMenuItem, DeleteMenuItem, GetMenu
  Infrastructure/  Conexão, models e repositório Mongoose, gerador de sequência
  Framework/http/  Express: rotas, controller, validação (Zod), tratamento de erro
  main/            Composition root (injeção de dependência), config, entrypoint
```

## Decisões de design

- **Modelo adjacency list** — cada item é um registro com `parentId`; a árvore é
  remontada em memória (O(n)) na consulta, que sempre retorna o menu inteiro.
- **Id sequencial** — como o contrato expõe `id` como String sequencial e
  `relatedId` como Number, um contador atômico (`$inc` + `upsert`) gera os ids;
  o `ObjectId` do Mongo não atende a esse formato.
- **Exclusão em cascata** — remover um item remove toda a sua subárvore, evitando
  registros órfãos.
- **Unicidade de `name`** — garantida por índice único no banco; a violação de
  chave (E11000) é traduzida para um erro de domínio.
- **Ports & Adapters** — a regra de negócio depende de uma interface de
  repositório, permitindo testes sem banco e a troca da persistência.
