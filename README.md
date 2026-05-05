# Writum

Aplikacja webowa wspomagająca automatyzację pracy biurowej przy składaniu wniosków projektowych i konkursowych. Pozwala uploadować dokumenty PDF, indeksować je wektorowo i prowadzić z nimi rozmowę przy użyciu GPT.

## Funkcjonalności

- Logowanie przez Google OAuth
- Tworzenie projektów i konkursów (osobne przestrzenie dla dokumentów)
- Upload plików PDF do AWS S3 z automatycznym indeksowaniem wektorowym (LlamaIndex + MongoDB Atlas)
- Czat RAG — zadawaj pytania do swoich dokumentów, model odpowiada w oparciu o ich treść
- Historia rozmów zapisywana w bazie
- Konfiguracja ustawień GPT (model, temperatura, chunk size itp.)
- Formularz kontaktowy przez SMTP

## Tech stack

- [Next.js 14](https://nextjs.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/) + [Flowbite React](https://flowbite-react.com/)
- [NextAuth.js](https://next-auth.js.org/) (Google OAuth)
- [MongoDB Atlas](https://www.mongodb.com/atlas) (baza danych + wyszukiwanie wektorowe)
- [AWS S3](https://aws.amazon.com/s3/) (przechowywanie plików)
- [LlamaIndex](https://www.llamaindex.ai/) (indeksowanie i retrieval)
- [OpenAI](https://openai.com/) (GPT-3.5-turbo-16k + text-embedding-3-large)
- [Redux Toolkit](https://redux-toolkit.js.org/) (zarządzanie stanem)

## Wymagania

- Node.js 18+
- Konto MongoDB Atlas z włączonym Vector Search (`vector_index`) i Full-Text Search (`text_index`) na kolekcji `llamaindex_db.indexes`
- Bucket AWS S3 z publicznym dostępem do odczytu
- Aplikacja Google OAuth w Google Cloud Console
- Klucz API OpenAI

## Uruchomienie lokalne

1. Sklonuj repozytorium:

```bash
git clone https://github.com/<twoj-login>/writum.git
cd writum
```

2. Zainstaluj zależności:

```bash
npm install
```

3. Skopiuj plik ze zmiennymi środowiskowymi i uzupełnij wartości:

```bash
cp .env.example .env.local
```

4. Uruchom serwer deweloperski:

```bash
npm run dev
```

Aplikacja będzie dostępna pod adresem `http://localhost:3000`.

## Konfiguracja MongoDB Atlas

W klastrze MongoDB Atlas należy utworzyć dwa indeksy na kolekcji `llamaindex_db.indexes`:

- **Vector Search index** o nazwie `vector_index` — na polu `embedding` (wymiary: 256)
- **Full-Text Search index** o nazwie `text_index` — na polu `text`

## Zmienne środowiskowe

Wszystkie wymagane zmienne środowiskowe opisane są w pliku [`.env.example`](.env.example).
