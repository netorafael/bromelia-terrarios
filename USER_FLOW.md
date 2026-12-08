# User flow — Bromélia Terrários

Documento de referência do fluxo atualmente implementado no web app. Use-o como base para criar uma imagem/diagrama no Gemini. Os nomes de telas e ações abaixo correspondem à interface em português.

## Visão geral

O Bromélia Terrários é um painel web responsivo para operação de uma loja de terrários. Há dois perfis:

- **Administrador:** visão geral, estoque, vendas/caixa, manutenção, análises, relatório semanal, equipe e acesso, e configurações.
- **Vendedor:** acesso operacional ao caixa de vendas. A navegação lateral mostra Vendas e o atalho **Abrir Caixa**; no celular há também o atalho **Caixa**.

O menu abre as telas dentro do mesmo painel, sem navegação por páginas/URLs individuais. O tema claro/escuro é alternável. Em telas pequenas, o menu lateral abre sobre o conteúdo e fecha ao selecionar uma opção.

## Fluxo principal

```mermaid
flowchart TD
    A[Início / carregar aplicação] --> B{URL contém convite e usuário não está autenticado?}
    B -- Sim --> C[Aceitação do convite]
    B -- Não --> D{Sessão autenticada?}
    D -- Não --> E[Login]
    D -- Sim --> F[Carregar perfil e loja]
    E -- Login válido --> F
    E -- Falha --> E1[Mostrar erro e permanecer no login]
    C -- Conta criada --> C1[Guardar convite pendente e voltar ao início]
    C1 --> E
    C -- Validação/cadastro falha --> C2[Mostrar erro no formulário]
    F --> G{Perfil}
    G -- Administrador --> H[Visão Geral]
    G -- Vendedor --> I[Vendas / Caixa]
    H --> J[Estoque]
    H --> I
    H --> K[Manutenção]
    H --> L[Análises]
    H --> M[Relatório semanal]
    H --> N[Configurações]
    H --> Q[Equipe e Acesso]
    I --> I1[Selecionar produtos e montar carrinho]
    I1 --> I2[Definir valor e forma de pagamento]
    I2 --> I3[Finalizar venda]
    I3 --> I4[Confirmação de sucesso]
    I4 --> I
    I --> O[Histórico de vendas — somente administrador]
    O --> I
    K --> K1[Cadastrar ou editar ordem]
    K1 --> K2[Acompanhar etapas da manutenção]
    K2 --> K3[Receber no caixa, se pagamento pendente]
    K3 --> I2
    J --> J1[Buscar, filtrar, editar quantidade/categoria]
    J --> J2[Cadastrar ou editar produto]
    N --> N1[Consultar dados da loja / alternar tema]
    Q --> Q1[Consultar papéis: Administrador ou Vendedor]
    Q --> Q2[Gerar convite e compartilhar link]
    Q2 --> C
    H -. sair .-> P[Confirmar saída]
    I -. sair .-> P
    P -- Cancelar --> G
    P -- Sair --> E
```

## Entrada, autenticação e convite

### Login

1. A aplicação recupera a sessão existente.
2. Sem sessão, apresenta a tela **Bromélia Terrários — Acesse o painel de gestão**.
3. A pessoa informa e-mail e senha; pode alternar a visualização da senha.
4. **Entrar** autentica a conta.
5. Se o login falhar, uma mensagem de erro aparece no formulário e a pessoa permanece na tela.
6. Se existir convite pendente no navegador, o sistema tenta aceitá-lo após o login; em caso de falha, encerra a sessão e mostra o erro.
7. Com autenticação válida, o sistema carrega o perfil de acesso e a loja. Enquanto carrega, exibe **Carregando...**.
8. Administrador segue para **Visão Geral**; vendedor segue para **Vendas**.

Não há fluxo de recuperação de senha exposto na tela de login.

### Aceitação de convite

1. A pessoa convidada abre o link e chega à tela **Convite Bromélia**.
2. Informa o e-mail, cria uma senha com pelo menos oito caracteres e confirma a senha.
3. Senha curta ou confirmação divergente gera erro sem criar a conta.
4. **Aceitar convite** cria a conta, guarda o token pendente no navegador e retorna ao login.
5. A pessoa entra com as credenciais recém-criadas; o convite é aceito e o papel escolhido pelo administrador define o acesso.

## Navegação e estrutura do painel

- **Menu lateral (administrador):** Visão Geral, Estoque, Vendas, Manutenção, Análises, Relatório semanal, Equipe e Acesso e Configurações.
- **Menu lateral (vendedor):** Vendas. O atalho **Abrir Caixa** também leva ao caixa.
- **Celular:** barra superior com botão para abrir o menu, marca e atalho Caixa; o painel lateral fecha após a escolha de uma tela.
- **Rodapé do menu:** identificação do perfil, nome da loja, controle de tema claro/escuro e **Sair**.
- **Sair:** abre confirmação. Cancelar mantém a sessão; confirmar encerra a sessão e retorna ao login.
- Tentar acessar telas administrativas como vendedor resulta na tela Vendas, não numa página administrativa.

## Fluxos por tela

### Visão Geral — administrador

- Apresenta cartões de **Receita do dia**, **Vendas realizadas hoje**, **Estoque disponível** e **Manutenções ativas**.
- Os cartões funcionam como atalhos:
  - Receita do dia → **Análises**.
  - Vendas realizadas hoje → **Vendas**.
  - Estoque disponível → **Estoque**.
  - Manutenções ativas → **Manutenção**.
- Abaixo, mostra gráficos de vendas e lucro estimado dos últimos seis meses, além de listas/resumos operacionais.

### Estoque — administrador

1. A tela mostra valor total em estoque, busca por nome e controle de filtros.
2. A lista permite filtrar por categoria e status; **Limpar busca/filtros** restaura a listagem.
3. Cada produto apresenta nome, categoria, quantidade, custo, preço de venda e status (**Em Estoque**, **Estoque Baixo** ou **Sem Estoque**).
4. Alterar a categoria ou quantidade atualiza o produto/estoque.
5. **Novo Produto** abre formulário com foto (câmera ou galeria), tipo, nome, categoria, quantidade, custo, preço de venda e status.
6. **Salvar Produto** valida nome, categoria, quantidade e custo; se válido, cria o produto e retorna à lista. **Cancelar** ou fechar descarta o formulário.
7. Editar produto abre o mesmo formulário preenchido; **Salvar Alterações** grava as mudanças.
8. Excluir produto pede confirmação do navegador; confirmar remove-o da listagem (desativa o produto), cancelar mantém.
9. Em telas pequenas, cada item pode ser expandido para ver detalhes e ações.

### Vendas / Caixa

1. Administrador e vendedor podem abrir o caixa. A tela apresenta o resumo das vendas do dia.
2. Fora do fluxo de pagamento de manutenção, a pessoa pode buscar produtos pelo nome e filtrar por categoria.
3. Tocar/clicar num produto o adiciona ao carrinho; selecionar novamente aumenta a quantidade.
4. No carrinho, os controles **+** e **−** ajustam unidades; **Remover** exclui a linha. Quando o carrinho sai da área visível no celular, aparece um botão flutuante com a quantidade para voltar até ele.
5. Em uma venda normal, **Adicionar miniatura** permite informar um valor e adiciona uma linha de miniatura ao carrinho.
6. A pessoa pode ajustar o valor final (limitado ao subtotal) e escolher **Pix**, **Crédito**, **Débito** ou **Dinheiro**.
7. **Finalizar Venda** só fica disponível com itens no carrinho.
8. Em caso de falha, a tela exibe o erro e mantém a operação para correção/tentativa novamente.
9. Em caso de sucesso, aparece **Venda Finalizada!** com total e pagamento; após a confirmação temporária, o carrinho e o valor personalizado são limpos.
10. Administradores têm dois caminhos adicionais:
    - **Histórico de vendas** → consultar lançamentos, registrar venda passada ou iniciar exclusão.
    - **Adicionar venda passada** → escolher data, produtos/quantidades, valor final e pagamento; registrar para voltar ao caixa. Erros são mostrados na própria tela.

### Histórico de vendas — administrador

- A lista exibe número, data, produtos ou indicação de manutenção, vendedor, forma de pagamento e total.
- **Adicionar venda passada** abre formulário com data (não posterior a hoje), produtos e quantidades, valor final estimado e forma de pagamento. É possível adicionar/remover itens. **Registrar venda** grava o lançamento.
- **Excluir venda** pede confirmação. Para venda de produto, a confirmação informa que o estoque será restaurado; para manutenção, informa que o pagamento será cancelado e voltará a ficar pendente.
- **Voltar para Vendas** retorna ao caixa. Mensagens de sucesso ou erro aparecem na tela.

### Manutenção

1. A tela lista ordens com cliente, terrário, datas de recebimento e prazo, valor, pagamento e observações; apresenta contadores de recebidos, em manutenção e entregues.
2. **Nova manutenção** abre cadastro com cliente, telefone opcional, terrário, prazo, valor, foto e observações. Prazo inválido gera mensagem de erro; ao salvar corretamente, a ordem entra na lista.
3. **Avançar etapa** percorre o fluxo visual **Recebido → Manutenção → Entregue**. **Voltar etapa** retorna uma etapa. Os estados **Aguardando aprovação** e **Pronto para retirada** podem existir nos dados, embora o indicador visual agrupe as etapas em três estágios.
4. Administradores podem editar ou excluir ordens. A edição abre o formulário preenchido; exclusão exige confirmação e remove também a venda vinculada, conforme o aviso.
5. Uma ordem com pagamento pendente oferece **Receber no caixa**:
   - Abre Vendas com o carrinho preenchido pela manutenção e o valor da ordem.
   - A pessoa escolhe uma das quatro formas de pagamento e seleciona **Finalizar Venda**.
   - O sistema registra o pagamento da manutenção; em sucesso, confirma o valor, limpa o contexto de pagamento e retorna à tela Manutenção.
6. **Adicionar manutenção passada** permite lançar um serviço já concluído, com cliente, telefone opcional, terrário, data de recebimento, prazo, valor pago e observações. O registro entra como **Entregue** e **Pago**.

### Análises — administrador

- Mostra receita total e total de pedidos com base em vendas pagas.
- Exibe gráficos de receita bruta e lucro mensal, desempenho por produto (até cinco produtos) e distribuição por forma de pagamento quando há dados.
- A tela é de consulta; não apresenta ações de edição de vendas ou período selecionável.

### Relatório semanal — administrador

- Resume os últimos sete dias: receita, vendas realizadas, ticket médio e custo registrado dos produtos.
- Mostra gráfico de evolução diária.
- **Ver vendas** abre o histórico de vendas.
- **Ver estoque** abre a gestão de estoque.
- O painel **Prioridades** lista até quatro produtos em estoque baixo; sem itens, informa que não há estoque baixo.

### Equipe e Acesso — administrador

- Página exclusiva para administradores, acessível pela barra lateral.
- **Papéis disponíveis** apresenta os dois níveis atuais:
  - **Administrador:** acesso às áreas administrativas, operacionais e configurações.
  - **Vendedor:** acesso operacional ao caixa, sem as páginas administrativas.
- **Convidar para a equipe:** informar e-mail, selecionar **Vendedor** ou **Administrador** e gerar um convite.
- Após gerar, a página mostra o link para copiar ou enviar pelo aplicativo de e-mail. Erros de carregamento ou geração são exibidos na página.
- A pessoa convidada segue o fluxo de criação de conta e aceitação descrito em **Aceitação de convite**.
- Esta versão não lista membros, altera papéis de pessoas já cadastradas nem revoga acesso; essas ações ficam fora do escopo atual.

### Configurações — administrador

- **Informações da Loja:** consulta nome, CNPJ, e-mail, telefone, endereço e cidade; campos são somente leitura.
- **Aparência:** alterna tema claro/escuro, aplicado à interface e persistido nas preferências da loja/navegador.

## Estados e feedbacks que devem aparecer no diagrama

- Carregamento inicial e carregamento de dados.
- Erros de autenticação, validação, carregamento ou gravação apresentados na tela correspondente.
- Confirmação antes de sair, excluir produto, excluir manutenção ou excluir venda.
- Confirmação visual após finalizar venda/pagamento.
- Lista vazia no estoque, histórico ou manutenção quando não há registros.
- Tema claro como padrão visual rosé; tema escuro como alternativa.

## Direção visual para a imagem

- Produto: painel administrativo da marca **Bromélia Terrários**, ligado a terrários e operação de loja.
- Estilo: limpo, acolhedor, botânico, elegante e funcional; cartões arredondados, ícones simples, hierarquia nítida e conectores com setas.
- Paleta principal: rosa blush e rosé (`#FEF0F2`, `#FDE0E2`, `#E28B9B`, `#D66D81`), fundos brancos, texto cinza-escuro. O tema escuro é uma variação, não o fluxo principal.
- Inclua um ponto de decisão para **Administrador vs. Vendedor**, um ramo específico para **Convite**, e os atalhos entre **Visão Geral**, **Estoque**, **Vendas**, **Manutenção**, **Análises**, **Relatório semanal**, **Equipe e Acesso** e **Configurações**.
- Dê destaque visual ao fluxo **Manutenção pendente → Receber no caixa → selecionar pagamento → confirmação → voltar à manutenção**.
- Não invente telas públicas, checkout de cliente, recuperação de senha, gestão detalhada de usuários, impressão de recibos ou funcionalidades que não estejam descritas aqui.

## Prompt pronto para o Gemini

Crie um infográfico de fluxo de usuário, em português, do web app “Bromélia Terrários”, usando este documento como fonte de verdade. Mostre o fluxo completo de entrada (sessão/login/convite), a decisão de perfil (Administrador ou Vendedor), as telas acessíveis a cada perfil e os caminhos entre elas. Detalhe os fluxos de Caixa/Vendas, Histórico de vendas, Estoque e Manutenção, incluindo estados de erro, confirmação e sucesso; conecte o pagamento de uma manutenção pendente ao caixa. Inclua Análises, Relatório semanal, Equipe e Acesso (papéis atuais e criação/compartilhamento de convites), Configurações, alternância de tema e saída da conta. Não inclua gestão nem revogação de membros, pois ainda não fazem parte do app. Organize como um mapa de navegação legível, com caixas para telas/ações, losangos para decisões e setas direcionais. Use visual botânico minimalista, cartões arredondados e paleta rosé/blush, branco e cinza-escuro, alinhada à identidade Bromélia Terrários. Priorize clareza e hierarquia, evite textos pequenos e não invente funcionalidades além das especificadas. Faça uma composição ampla, tipo mapa de produto, apropriada para apresentação.
