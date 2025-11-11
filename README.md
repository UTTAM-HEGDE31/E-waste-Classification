# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/97c9e69e-5298-48f9-af4c-c7573b8691a6

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/97c9e69e-5298-48f9-af4c-c7573b8691a6) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/97c9e69e-5298-48f9-af4c-c7573b8691a6) and click on Share -> Publish.

## Run with Docker

You and your friend can run the app with Docker (no local installs needed):

```sh
# 1) Build images
docker compose build

# 2) Start containers
docker compose up -d

# Frontend will be available at http://localhost:5173
# Backend at http://localhost:5000

# 3) View logs
docker compose logs -f

# 4) Stop
docker compose down
```

Notes:
- The frontend image is built with `VITE_BACKEND_URL` pointing to the backend service (`http://mini-backend:5000`).
- If you ever need to switch the backend target, edit `docker-compose.yml` build args and rebuild.
- The Flask backend uses SQLite inside the container by default; data persists in the named volume.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
