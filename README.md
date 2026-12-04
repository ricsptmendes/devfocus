# DevFocus

Uma aplicação web de produtividade para programadores, estudantes e qualquer pessoa que queira trabalhar com menos distrações. Junta um temporizador Pomodoro, uma lista de tarefas e estatísticas diárias num único painel.

## Funcionalidades

- Sessões de foco de 25 minutos e pausas de 5 ou 15 minutos.
- Iniciar, pausar, continuar e reiniciar o temporizador.
- Adicionar, concluir e remover tarefas; limpar tarefas concluídas.
- Estatísticas diárias de sessões e minutos de foco.
- Armazenamento local de tarefas e estatísticas (`localStorage`).
- Interface responsiva em português, sem dependências nem serviços externos.

## Tecnologias

HTML5, CSS3 e JavaScript (Vanilla JS).

## Executar localmente

Abre `index.html` num navegador moderno. Para uma origem HTTP local mais consistente, podes usar o servidor incluído no Python 3, a partir da pasta do projeto:

```bash
python -m http.server 8000
```

Depois abre `http://localhost:8000`.

## Publicar no GitHub Pages

1. Cria um repositório público chamado `devfocus` no GitHub.
2. Carrega os ficheiros desta pasta para a raiz do repositório (ou usa os comandos abaixo, depois de criares um repositório vazio).
3. Em **Settings → Pages**, escolhe **Deploy from a branch**, seleciona a branch `main` e a pasta `/ (root)`, e guarda.
4. Quando a publicação terminar, o GitHub mostra o endereço do site. Normalmente é `https://TEU-UTILIZADOR.github.io/devfocus/`.

```bash
git init
git add .
git commit -m "Initial commit: DevFocus"
git branch -M main
git remote add origin https://github.com/TEU-UTILIZADOR/devfocus.git
git push -u origin main
```

Substitui `TEU-UTILIZADOR` pelo teu nome de utilizador. Se o repositório já tiver commits, usa a opção de carregar ficheiros ou clona-o antes de copiares o projeto.

## Estrutura

```text
devfocus/
├── index.html   # Estrutura e interface
├── style.css    # Tema escuro e design responsivo
├── app.js       # Temporizador, tarefas e estatísticas
└── README.md    # Documentação
```

## Notas

Os dados são guardados no próprio navegador e não são sincronizados entre dispositivos. Se o armazenamento local estiver indisponível, a aplicação continua a funcionar, mas os dados poderão perder-se ao fechar a página. O temporizador é reiniciado quando a página é recarregada. As estatísticas contam apenas sessões de foco concluídas.

## Ideias para evoluir

- Durações de sessão personalizáveis.
- Notificações opcionais e sons de conclusão.
- Histórico semanal com gráficos.
- Exportação de tarefas e estatísticas.
- Tema claro e escuro.
