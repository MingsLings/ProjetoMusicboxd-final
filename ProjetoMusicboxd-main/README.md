# Musicboxd

Aplicativo mobile de diário musical inspirado em apps de registro e avaliação. A pessoa salva as músicas que já ouviu, dá uma nota de 1 a 5 estrelas, escolhe a data da audição e pode escrever um comentário. Desenvolvido com React Native, Expo e Firebase.

## Recursos

- Cadastro, login e logout com Firebase Authentication.
- Diário pessoal sincronizado em tempo real pelo Cloud Firestore.
- Registro de música, artista, nota de 1 a 5 estrelas, data ouvida e comentário opcional.
- Capa escolhida da galeria e enviada ao ImgBB.
- Resumo de faixas registradas e nota média.
- Edição e remoção de registros com confirmação.
- Área Descobrir com busca de pessoas e visualização dos diários em um modal.
- Formulário de registro e edição com DateTimePicker.
- Navegação por abas: Diário, Descobrir e Perfil.
- Alternância de tema claro/escuro com preferência salva localmente.

## Executar

```bash
npm install
npx expo start --go
```

Para abrir no celular, use o Expo Go compatível com o SDK do projeto e escaneie o QR code. Se a rede local bloquear a conexão, instale `@expo/ngrok` (já incluído nas dependências) e execute:

```bash
npx expo start --go --tunnel
```

Outros comandos: `npm run web`, `npm run android` e `npm run ios`.

## Firebase

Configure um projeto Firebase com Authentication por e-mail/senha e Cloud Firestore. Atualize as credenciais em `services/firebase.ts`.

Para enviar capas, crie uma chave no ImgBB e defina `EXPO_PUBLIC_IMGBB_API_KEY` no arquivo `.env` (veja `.env.example`). Essa variável é incorporada ao app cliente e pode ser extraída do aplicativo; para uso em produção, mova o upload para um backend.

Cada documento da coleção `musicLogs` contém:

- `userId`: proprietário do registro.
- `title`: título da música.
- `artist`: artista.
- `rating`: nota de 1 a 5.
- `listenedAt`: data selecionada da audição.
- `review`: comentário opcional.
- `imageUrl`: URL pública da capa enviada ao ImgBB.
- `createdAt`: data de gravação.

O aplicativo grava em `userProfiles/{uid}` somente o nome público da conta. Perfis de contas existentes são criados quando essas contas entram novamente ou iniciam o aplicativo com uma sessão ativa; não é possível listar contas existentes diretamente pelo Firebase Authentication.

**Privacidade:** com as regras abaixo, qualquer pessoa autenticada pode ler os nomes e todos os registros dos diários, incluindo comentários e capas. Apenas o proprietário pode alterá-los. Aplique essas regras no console do Firestore antes de usar a descoberta; as regras antigas que restringem a leitura ao proprietário não permitem visualizar outros diários.

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /userProfiles/{userId} {
      allow read: if request.auth != null;
      allow create, update: if request.auth != null
        && request.auth.uid == userId
        && request.resource.data.keys().hasOnly(['displayName'])
        && request.resource.data.displayName is string
        && request.resource.data.displayName.size() > 0;
      allow delete: if request.auth != null && request.auth.uid == userId;
    }
    match /musicLogs/{logId} {
      allow create: if request.auth != null
        && request.resource.data.userId == request.auth.uid
        && request.resource.data.title is string
        && request.resource.data.artist is string
        && request.resource.data.rating is int
        && request.resource.data.rating >= 1
        && request.resource.data.rating <= 5
        && request.resource.data.listenedAt is timestamp
        && request.resource.data.imageUrl is string;
      allow read: if request.auth != null;
      allow delete: if request.auth != null
        && resource.data.userId == request.auth.uid;
      allow update: if request.auth != null
        && resource.data.userId == request.auth.uid
        && request.resource.data.userId == resource.data.userId
        && request.resource.data.title is string
        && request.resource.data.artist is string
        && request.resource.data.rating is int
        && request.resource.data.rating >= 1
        && request.resource.data.rating <= 5
        && request.resource.data.listenedAt is timestamp
        && request.resource.data.imageUrl is string;
    }
  }
}
```

## Estrutura principal

- `app/(auth)/`: login e cadastro.
- `app/(home)/`: diário, descoberta e perfil.
- `components/MusicLogModal.tsx`: formulário de avaliação e data.
- `components/UserDiaryModal.tsx`: diário de outra pessoa, somente para leitura.
- `services/musicDiary.ts`: gravação, observação, edição e remoção de registros.
- `services/userProfiles.ts`: publicação e consulta dos nomes dos usuários.
- `services/imageUpload.ts`: envio de capas ao ImgBB.
- `contexts/ThemeContext.tsx`: tema e persistência da preferência.
