# Ecológica FM — site e rádio on-line

Site institucional da Ecológica FM. Reúne o player da rádio, programação, notícias regionais e canais de participação dos ouvintes.

## Funcionalidades

- Player de transmissão on-line e chat ao vivo
- Grade de programas e páginas de cada programa
- Notícias locais, notícias urgentes e matérias de veículos parceiros
- Envio de pedidos de música e mensagens para a rádio
- Agenda de eventos, equipe, contato e área administrativa
- Banners publicitários e área de patrocinadores

O conteúdo e os registros da aplicação usam Supabase. O projeto também inclui integração com Vercel Blob para arquivos enviados.

## Tecnologias

- Next.js 16 com App Router
- React 19 e TypeScript
- Tailwind CSS 4
- Supabase e Vercel Blob
- Vitest para testes

## Executar localmente

Requisitos: Node.js e npm. Instale as dependências e inicie o servidor de desenvolvimento:

```sh
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). Para usar os recursos ligados ao Supabase e ao armazenamento de arquivos, configure as variáveis de ambiente exigidas pelo projeto no ambiente local. Não publique chaves privadas.

## Verificações

```sh
npm run lint
npm run build
```

## Estrutura

- `src/app/`: páginas, rotas e endpoints
- `src/components/`: player, chat e componentes da interface
- `src/lib/`: acesso a dados, Supabase, auditoria e utilitários
- `public/`: arquivos estáticos e identidade visual

Site: [radio-rouge.vercel.app](https://radio-rouge.vercel.app/)
