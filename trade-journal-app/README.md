# Journal de trading — déploiement

Ton app est déjà connectée à ta base Supabase. Il reste une seule étape : la mettre en ligne pour obtenir un lien à partager avec tes associés.

## Déployer sur Vercel (gratuit, 5 minutes, aucune carte de crédit)

1. Va sur **https://vercel.com** et crée un compte (tu peux t'inscrire avec GitHub, Google, ou un email)
2. Une fois connecté, clique sur **Add New → Project**
3. Choisis **"Deploy without Git"** / glisse-dépose le dossier complet `trade-journal-app` (celui qui contient `package.json`)
   - Si Vercel te demande un repo Git et ne propose pas l'option glisser-déposer directement, l'alternative la plus simple est d'utiliser leur CLI (voir plus bas)
4. Vercel détecte automatiquement que c'est un projet Vite — laisse les réglages par défaut
5. **Important** : avant de cliquer sur "Deploy", ouvre la section **Environment Variables** et ajoute ces deux variables (déjà présentes dans le fichier `.env` du projet) :
   - `VITE_SUPABASE_URL` → `https://gipklwosurezdshkffjm.supabase.co`
   - `VITE_SUPABASE_KEY` → `sb_publishable_4Vbos8vzv-RaWIs1o29HPA_-GqjnSaS`
6. Clique sur **Deploy**
7. Après 1-2 minutes, Vercel te donne un lien du type `https://ton-projet.vercel.app` — c'est le lien à partager avec tes associés !

## Alternative : déployer avec la ligne de commande (si tu as Node installé)

Depuis le dossier du projet :

```bash
npm install -g vercel
cd trade-journal-app
vercel
```

Suis les instructions à l'écran (connexion, nom du projet). Quand on te demande les variables d'environnement, ajoute les deux mentionnées ci-dessus, ou fais-le après coup dans le dashboard Vercel sous **Settings → Environment Variables**, puis redéploie avec `vercel --prod`.

## Comment ça marche ensuite

- Tu envoies le lien (`https://ton-projet.vercel.app`) à tes associés par message ou email
- Chacun l'ouvre sur son téléphone ou ordinateur, choisit son nom, et commence à logger ses trades
- Tout est sauvegardé en temps réel dans ta base Supabase — toi, en tant qu'admin, tu vois tout se synchroniser automatiquement dans ton tableau de bord, sans rien faire de plus

## Sécurité — à savoir

Cette version utilise un accès simple où n'importe qui avec le lien peut entrer un nom de la liste et ajouter des trades. C'est suffisant pour une petite équipe de confiance, mais :
- N'importe qui avec le lien peut techniquement écrire des trades sous le nom de n'importe qui (pas de mot de passe)
- Si tu veux ajouter une vraie protection par mot de passe plus tard, c'est possible à ajouter (authentification Supabase)

## Modifier la liste des associés

Pour ajouter ou enlever des noms, ouvre `src/App.jsx` et modifie cette ligne en haut du fichier :

```js
const ASSOCIES = ['Toi (Admin)', 'Marc', 'Sophie', 'Julien', 'Léa'];
```
