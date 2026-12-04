# CLAUDE.md

Guia para o Claude Code neste repositório. Descreve o que **existe de fato** no código hoje; quando algo do plano não estiver implementado, está marcado como tal.

## Visão geral

OdontoPro: SaaS de agendamento para clínicas odontológicas. O dono da clínica gerencia serviços e horários em um painel; pacientes agendam por uma página pública (`/clinic/[id]`).

- **Next.js 15.1.7** (App Router) + **React 19** + **TypeScript** (strict)
- **Prisma 7** com PostgreSQL, driver `@prisma/adapter-pg`
- **Auth.js / next-auth 5 beta** (`^5.0.0-beta.32`), login **somente via GitHub**
- **Tailwind CSS 3.4** + **shadcn/ui** (estilo `new-york`, Radix, `lucide-react`)
- **react-hook-form** + **zod v4** (`z.email()`, `z.date()`, etc.) com `@hookform/resolvers`
- **sonner** para toasts; **react-datepicker** para data
- Textos da UI e mensagens de erro em **pt-BR**. Identificadores de código em inglês (`createNewAppointment`, `getInfoSchedule`). Mantenha o padrão do arquivo que estiver editando.

## Comandos

```bash
npm run dev            # next dev --turbopack em http://localhost:3000
npm run build          # build de produção (roda lint antes)
npm run start          # serve o build
npm run lint           # next lint (flat config em eslint.config.mjs)
npx tsc --noEmit       # checagem de tipos isolada (passa hoje)

npx prisma generate                    # regenera o client em src/generated/prisma
npx prisma migrate dev --name <nome>   # cria e aplica migration em prisma/migrations
npx prisma studio                      # UI do banco
```

- **Não há suíte de testes** configurada. Não invente comandos `test` ou `type-check`: eles não existem no `package.json`.
- Ao terminar uma série de mudanças, rode `npx tsc --noEmit` e `npm run lint`. O lint deve passar sem erros. Para corrigir ordenação de imports, use `npx next lint --fix --file <arquivo>`.
- Prettier com `prettier-plugin-tailwindcss` ordena as classes Tailwind (`.prettierrc.json`).

## Variáveis de ambiente

`.env` (nunca commitar; `.env*` está no `.gitignore`):

| Variável | Uso |
|---|---|
| `DATABASE_URL` | Prisma (`prisma.config.ts` e `src/lib/prisma.ts` via `dotenv/config`) |
| `AUTH_SECRET` | Auth.js |
| `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET` | OAuth GitHub |
| `NEXT_PUBLIC_URL` | URL pública da aplicação |

- Callback do OAuth em dev: `http://localhost:3000/api/auth/callback/github`.
- **Não existe `.env.example` no repositório.** Ao criá-lo, liste as chaves **sem valores**.
- `NEXT_PUBLIC_*` só para valores seguros no client. Segredos só em Server Actions, Route Handlers ou `src/lib`.

## Estrutura

```
src/
  app/
    (public)/              landing (page.tsx, _components/: header, hero, professionals, footer)
                           _actions/login.ts        → handleRegister(provider): signIn com redirect para /dashboard
      clinic/[id]/         página pública de agendamento (id = User.id da clínica)
        _actions/          create-appointment.ts (createNewAppointment)
        _data-access/      get-info-schedule.ts (getInfoSchedule, tipo ClinicForSchedule)
        _components/       schedule-content.tsx (client), schedule-form.tsx (hook RHF),
                           schedule-time-list.tsx, date-pick.tsx
    (panel)/dashboard/     painel autenticado do dono
      layout.tsx           envolve tudo em SidebarDashboard
      page.tsx, plans/     (plans é placeholder, protegido por getSession)
      profile/             _actions/update-profile.ts, _data-access/get-info-user.ts (getUserData, tipo ProfileUser)
        _components/       profile.tsx (client), profile-form.tsx (hook RHF e valores iniciais),
                           profile-schedule-editor.tsx (funcionamento por dia da semana)
      services/            _actions/{create,update,delete}-service.ts, _data-access/get-all-service.ts, _components/
    api/
      auth/[...nextauth]/  handlers do Auth.js
      schedule/get-appointments/route.ts   GET ?userId=&date=YYYY-MM-DD → string[] de horários "HH:MM" bloqueados
  components/
    ui/                    primitivos shadcn (gerados via components.json)
    session-auth.tsx       SessionProvider
  lib/
    auth.ts                NextAuth(PrismaAdapter, GitHub) → exporta handlers, signIn, signOut, auth
    getSession.ts          reexporta auth
    prisma.ts              singleton do PrismaClient (cache em global fora de produção)
    schedule-slots.ts      regras de horário por dia (SLOT_DURATION_MINUTES, getDaySlots, isSlotSequenceAvailable,
                           buildSlotOptions...). Sem dependências de servidor: usada no cliente e na action
    blocked-slots.ts       getBlockedMinutes / getDayRange (servidor: agendamentos do dia)
    clinic-profile-schema.ts  schema zod do perfil (form e action compartilham), com validação de intervalos
    brand-theme.ts         cor da marca: presets, DEFAULT_BRAND_COLOR, contraste, buildBrandStyle (variáveis --brand)
    time-slots.ts          OBSOLETO (ver Dívidas): não é mais importado
    utils.ts               cn()
  utils/                   convertCurrency.ts, formatCurrency.ts, formatPhone.ts, formatCnpj.ts, formatCep.ts
types/next-auth.d.ts       augmentation de Session.user (id, status, stripe_customer_id...)
prisma/schema.prisma       modelo de domínio; migrations em prisma/migrations
```

Não há `middleware.ts`. **A proteção de rotas é feita página a página** (ver Segurança).

## Convenções de código

### Server vs Client

- Server Components por padrão. Use `"use client"` só com hooks, eventos ou APIs do browser.
- Páginas (`page.tsx`) buscam dados no servidor e passam props para um componente `*-content.tsx` client.
- **Nunca** importe `prisma` em Client Component.
- Um Client Component pode importar **tipos** de um `_data-access` com `import type`. Isso é apagado na compilação e não puxa o Prisma para o bundle.

### Server Actions (mutações) — `_actions/`

Contrato fixo, seguido pelo código atual:

1. `"use server"` no topo do arquivo.
2. `const session = await auth()` (exceto ações públicas, como `create-appointment.ts`).
3. `schema.safeParse(formData)` com zod; em caso de erro, devolver `{ error: <mensagem pt-BR> }`.
4. Prisma. **Sempre filtrar pelo dono** em update e delete (`where: { id, userId: session.user.id }`).
5. `revalidatePath("/rota")` quando algo visível mudar.
6. Retornar `{ data }` ou `{ error }`. **Não lançar exceções para o client**: o `try/catch` envolve o Prisma e devolve erro amigável.

O client chama a action, verifica `error` e mostra `toast.error` ou `toast.success`.

Regras de negócio que devem sair como `{ error }` mesmo dentro de transação: lance um erro de classe própria (ex.: `BookingError`) e capture no `catch`, que a transação reverte.

### Data-access — `_data-access/`

- Funções de leitura chamadas pelos Server Components da página.
- Retornam o dado ou `null`, nunca lançam (erro vai para `console.error` e volta `null`).
- **Não use `"use server"` em `_data-access/`.** Em um arquivo `"use server"`, toda função exportada vira endpoint RPC chamável pelo browser sem passar pela página.
- **Use `select` explícito** para o que vai ao client. Não devolva o User inteiro: `email` e `stripe_customer_id` não podem chegar ao browser via props do Server Component. Exporte o tipo com `Prisma.UserGetPayload<{ select: typeof xxxSelect }>`.

### Formulários

- Schema zod + hook `useXxxForm()` (react-hook-form + `zodResolver`) em `*-form.tsx`, consumido pelo componente client.
- Campos monetários no form ficam como string (`"R$ 1.234,56"`) e são convertidos com `convertRealToCents` antes da action.
- Use os primitivos `Form`, `FormField`, `FormItem`, `FormLabel`, `FormControl` e `FormMessage` de `src/components/ui/form.tsx`.
- Toda mensagem de validação em pt-BR.

### Dinheiro, duração e horários

- `Service.price` é **Int em centavos**. Exiba com `formatCurrency(price / 100)` e converta a entrada com `convertRealToCents`.
- `Service.duration` é em **minutos**. Slots têm **30 min**: um serviço ocupa `Math.ceil(duration / 30)` slots consecutivos. Use `SLOT_DURATION_MINUTES` de `src/lib/schedule-slots.ts` em vez de repetir `30`.
- **Horário de funcionamento é por dia da semana**: `OpeningHour` (`weekday` 0=domingo … 6=sábado, `startTime`, `endTime` em `"HH:MM"`). Um dia pode ter até 3 intervalos (ex.: manhã e tarde). Dia sem registros = fechado. Os slots de um dia saem de `getDaySlots(getIntervalsForWeekday(...))`: um slot de 30 min só entra se cabe inteiro no intervalo.
- Um serviço só cabe se os `n` slots consecutivos existem no dia **e** estão livres. Um intervalo de almoço (sem slots entre eles) quebra a sequência: `isSlotSequenceAvailable` cuida disso. Nunca calcule sequência por índice de array.
- `updateProfile` troca todos os `OpeningHour` do usuário numa transação (`deleteMany` + `createMany`) só com os dias abertos. Valide sempre com `clinicProfileSchema`, que também checa início < fim e sobreposição.

### Estilo

- **Tailwind only**: classes utilitárias, com `cn()` de `src/lib/utils.ts` para condicionais. Sem CSS inline (`style={{}}`) e sem styled-components.
- **Exceção de cor dinâmica**: a cor da clínica não existe em tempo de build, então é passada por variável CSS (`buildBrandStyle` em `src/lib/brand-theme.ts`, no `style` do wrapper). Os componentes usam só tokens: `bg-brand`, `text-brand`, `text-brand-foreground`, `border-brand`. Não escreva a cor à mão em classes nem em `style` fora desse helper; a única outra exceção é a bolinha de cada preset no editor de aparência.
- Cor da marca: `brandColor` no `User` (`#rrggbb`, nulo = `DEFAULT_BRAND_COLOR`). O texto sobre a marca é escolhido por contraste (`getForegroundColor`); presets ficam em `BRAND_PRESETS`.
- Novos tokens de cor ou raio vão em `tailwind.config.ts` (que usa CSS variables definidas em `src/app/globals.css`) antes de serem usados.
- Componentes shadcn: adicione pela CLI (`components.json`) e não edite o primitivo sem necessidade. Componentes de feature ficam em `_components/`, não em `src/components/ui/`.

### TypeScript e imports

- **Nunca `any`.** Use `unknown` com type guard.
- Apenas ES modules, **sem `require()`**. `tailwind.config.ts` usa `require` hoje; é exceção a corrigir.
- Use o alias `@/` (`@/lib/prisma`, `@/components/ui/button`). Evite imports relativos longos como `../../../../../../public/...`.
- Imports ordenados pelo `simple-import-sort` (`npx next lint --fix --file <arquivo>`).
- Prisma client: importe de `@/generated/prisma/client`, nunca de `@prisma/client`. `src/generated` é ignorado pelo git; depois de mudar o `schema.prisma`, rode `npx prisma generate`.
- Para tipos com `select` ou `include`, use `Prisma.UserGetPayload<...>` ou `Prisma.TransactionClient` para o `tx` de transações.

### Nomes

- Arquivos em **kebab-case**. Componentes React em **PascalCase** (`ScheduleTimeList`).
- Actions: verbo + entidade (`create-service.ts`, `update-profile.ts`). Data-access: `get-…`.
- Use `console.error` só para erro inesperado no servidor. Não adicione `console.log`.

## Modelo de domínio (`prisma/schema.prisma`)

- **User** = clínica ou profissional. Tem os campos do Auth.js (relações `accounts`, `sessions`, `Authenticator`), mais `status Boolean` (clínica aberta ou fechada), `timeZone`, `stripe_customer_id` e os dados da clínica: `legalName` (razão social), `cnpj`, `responsibleCro` (CRO), `contactEmail` (contato, diferente do e-mail de login), `phone`, `cep`, `address` (logradouro), `number`, `complement`, `neighborhood`, `city`, `state` (UF). Os horários ficam em `openingHours`.
- **OpeningHour** (`opening_hours`) pertence ao User: `weekday`, `startTime`, `endTime`. Ver "Dinheiro, duração e horários".
- `User.times String[]` ainda existe no banco, mas **não é mais lido nem gravado**. Foi substituído por `OpeningHour` e fica só para não perder dados antigos (ver Dívidas).
- **Service** pertence ao User. `status=false` é soft delete: toda leitura pública filtra `status: true`.
- **Appointment** guarda `appointmentDate` (DateTime, dia à meia-noite local), `time` (`"HH:MM"` do slot inicial), `name`, `email`, `phone`, `serviceId` e `userId`. Não há campo de status (confirmado ou cancelado).
- **Subscription** (1:1 com User; `plan` = `BASIC` | `PROFESSIONAL`, `priceId`, `status` string) e **Reminder** pertencem ao User. Cobrança com Stripe ainda não está implementada: só o campo existe.
- Migrations existentes: `20251230144721_add_tables`, `20251230145314_alter_table_user`, `20251230220046_alter_database`, `20261204005559_normalize_time_slots`, `20261204013826_clinic_profile_opening_hours`, `20261204015245_user_brand_color`. **Nunca edite migration já aplicada**; crie uma nova.
- O banco é **remoto** (Neon, `neondb`), não local. `prisma migrate dev` aplica no banco de verdade: revise o SQL com `--create-only` antes.

## Fluxo de agendamento

Arquivos: `clinic/[id]/`, `api/schedule/get-appointments/route.ts`, `src/lib/schedule-slots.ts` e `src/lib/blocked-slots.ts`.

1. `clinic/[id]/page.tsx` chama `getInfoSchedule({ userId })`, que carrega a clínica com `openingHours` e `services` ativos (campos mínimos). Sem usuário, faz `redirect("/")`.
2. `schedule-content.tsx` (client) calcula os slots do dia escolhido com `getDaySlots(getIntervalsForWeekday(openingHours, dia da semana))`, e busca `/api/schedule/get-appointments?userId=…&date=YYYY-MM-DD` para os horários bloqueados.
3. O route handler chama `getBlockedMinutes(prisma, { userId, date })`, que lê os `Appointment` do dia e marca os slots ocupados pela duração de cada serviço. Devolve os horários `"HH:MM"` bloqueados.
4. `schedule-content.tsx` monta as opções com `buildSlotOptions` (habilitado = sequência livre e não passado, quando é hoje). `schedule-time-list.tsx` só renderiza essas opções.
5. `_actions/create-appointment.ts` (`createNewAppointment`) valida e grava **dentro de uma transação `Serializable`**, usando as mesmas funções de `schedule-slots.ts` e `getBlockedMinutes`.

**Invariantes que `createNewAppointment` garante:** a clínica existe e está aberta (`status`); o `serviceId` pertence à clínica e está ativo; o `time` é um slot do dia da semana escolhido; a sequência de slots está livre no momento da gravação. Falhas de regra voltam como `{ error }` com a mensagem em pt-BR.

**Não garante:** horário já passado (ver Dívidas).

**Timezone:** a data vem do browser e é normalizada no servidor com `new Date(y, m, d)`, no fuso do servidor. A checagem de "slot passado" usa o relógio do browser. Ao mexer nesse fluxo, use `YYYY-MM-DD` local nos dois lados e não use `toISOString()` para dia. `getDayRange` em `src/lib/blocked-slots.ts` é a única fonte do intervalo do dia.

## Segurança e autenticação

- Login só via GitHub. `auth.ts` usa `trustHost: true`.
- **Não reverta `next-auth` para versão anterior a `beta.32`.** Versões antigas falham no callback do GitHub com `unexpected iss (issuer) response parameter value` (`CallbackRouteError`): o `@auth/core` anterior não declarava o issuer do GitHub.
- Proteção de páginas do painel: cada `page.tsx` de `(panel)/dashboard` chama `getSession()` e faz `redirect("/")` sem sessão. Ao criar página nova no painel, **repita esse padrão**. Se a página buscar dados do usuário, use `session.user.id`, nunca um id vindo da URL ou da query.
- Toda action do painel chama `auth()` e filtra pelo `session.user.id`.
- Actions públicas (agendamento) não têm sessão: validam todo input com zod e checam disponibilidade no servidor.
- `types/next-auth.d.ts` declara `session.user` com os campos extras do User. Se um campo novo precisar estar na sessão, atualize `auth.ts` (callbacks) e o tipo juntos.

## Git e workflow

- Branches: `feat/`, `fix/`, `chore/` + descrição em kebab-case (ex.: `feat/schedule-cancel`).
- Commits: **Conventional Commits** em inglês, no imperativo, com minúsculas após o tipo. O histórico usa `feat: implement …`. Ex.: `fix: revalidate schedule slots on server`.
- Antes de commitar: `npx tsc --noEmit` e o lint dos arquivos alterados. Não aumente a contagem de erros de lint.

## Dívidas conhecidas (corrigir ao tocar na área)

0. **Remover arquivos obsoletos** (a remoção foi negada no momento; apague manualmente ou peça para remover): `src/lib/time-slots.ts` e `src/app/(public)/clinic/[id]/_components/schedule-utils.ts`. Nenhum código os importa mais.
0. **Remover a coluna `users.times`** em uma migration futura, quando confirmar que não precisa mais dos dados antigos. Hoje ela é só mantida no schema.
1. **Horário já passado não é validado no servidor.** `createNewAppointment` não compara a data/hora com o agora. Isso depende do fuso: o servidor e a clínica podem estar em fuso diferentes. `User.timeZone` existe, mas não é usado. Corrigir junto com a definição de fuso da clínica.
2. **`src/app/layout.tsx`** ainda tem a metadata do template (`"Create Next App"`) e `lang="en"`. Deveria ser pt-BR e ter o nome do produto.
3. **`handleRegister`** (`(public)/_actions/login.ts`) faz o login via GitHub, não um cadastro: o nome engana. Renomear para `handleLogin` ao tocar nele (atualize `header.tsx`).
4. **`console.log`** restante em `get-appointments/route.ts` (catch) e `schedule-content.tsx` (catch do fetch). Trocar por `console.error`.
5. **`tailwind.config.ts`** usa `require("tailwindcss-animate")` em arquivo TS/ESM. Converter para `import`.
6. **`README.md`** ainda é o boilerplate do `create-next-app`.
7. **`.env.example`** não existe (ver Variáveis de ambiente).
8. Imagem da clínica: `next.config.ts` só autoriza `avatars.githubusercontent.com`. Outro host exige nova entrada em `remotePatterns`.

## Gotchas

- `revalidatePath()` e `revalidateTag()` só funcionam em Server Actions e Route Handlers.
- Server Actions não lançam erro para o client: ele só vê o que a action retorna. Exceção não tratada vira falha silenciosa.
- `Date` passado de Client Component para Server Action chega como `Date` no servidor (serialização suportada pelo Next).
- **Não rode `next build` com `next dev` ativo.** Os dois escrevem em `.next` e o build deixa artefatos de produção que quebram o cache do dev (sintoma observado: página em branco). Se acontecer, pare o dev, apague `.next` e suba o dev de novo.
- `src/generated/prisma` não existe em clone limpo: rode `npx prisma generate` antes de `tsc` ou `build`.
- **Depois de `prisma migrate dev` ou `prisma generate` com o `next dev` ativo, reinicie o dev.** `src/lib/prisma.ts` guarda o client em `global` fora de produção, então o processo antigo continua com o client sem os models novos. Sintoma: página que redireciona para `/` sem motivo (o `getInfoSchedule` cai no `catch` e devolve `null`).
- Transação `Serializable` em `createNewAppointment`: um conflito de concorrência no Postgres cai no `catch` e volta como `"Erro ao cadastrar agendamento"`.
- O projeto **não** usa Supabase. Stripe também não está integrado, apesar de `stripe_customer_id` e o model `Subscription` existirem. Não adicione essas integrações sem pedido explícito.
