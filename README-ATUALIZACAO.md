# GESTOR-PRO — atualização de interface

Esta versão mantém a estrutura existente de autenticação, cadastro, armazenamento local e separação de dados por conta.

## Melhorias desta versão
- Rolagem vertical própria na navegação lateral.
- Remoção do cartão “Precisa de ajuda?”.
- “Minha conta” reposicionada abaixo de “Configurações”.
- Saudação dinâmica na visão geral usando o nome da empresa ou do titular.
- Cadastro mais compacto e centralizado, sem alterar a página de login.
- Tela de carregamento durante a entrada no sistema.
- Transições leves entre páginas e microinterações.
- Alternância entre tema escuro e claro, com preferência salva por conta neste navegador.
- Ajustes de responsividade para telas menores e diferentes alturas.

## Executar no Windows
Abra no VS Code a pasta interna `GESTOR-PRO` (a que contém `package.json`) e execute:

```powershell
npm.cmd install
npm.cmd run dev
```

Os dados do sistema continuam armazenados localmente no navegador. O tema escolhido também é salvo localmente por conta.
