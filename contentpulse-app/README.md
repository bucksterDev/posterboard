# ContentPulse

AI-powered content curation assistant for social media marketers. Generate tailored content ideas for X/Twitter, Facebook, LinkedIn, and your blog.

## Features

- 🎯 **Industry-specific content** - Tailored to your niche
- 📊 **Multi-channel support** - X, Facebook, LinkedIn, Blog
- 🔍 **Real-time trends** - Uses web search for current topics
- ✏️ **Edit-in-place** - Make AI suggestions your own
- 📎 **Source citations** - See where ideas come from

## Quick Deploy to Vercel

### Option 1: One-Click Deploy
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/contentpulse&env=ANTHROPIC_API_KEY&envDescription=Your%20Anthropic%20API%20key%20from%20console.anthropic.com)

### Option 2: Manual Deploy

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/contentpulse.git
   git push -u origin main
   ```

2. **Deploy on Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repo
   - Add environment variable:
     - Name: `ANTHROPIC_API_KEY`
     - Value: Your API key from [console.anthropic.com](https://console.anthropic.com)
   - Click "Deploy"

## Local Development

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment**
   ```bash
   cp .env.example .env.local
   # Edit .env.local and add your ANTHROPIC_API_KEY
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000)

## Environment Variables

| Variable | Description |
|----------|-------------|
| `ANTHROPIC_API_KEY` | Your Anthropic API key (required) |

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **AI**: Anthropic Claude API with web search
- **Icons**: Lucide React

## Project Structure

```
contentpulse-app/
├── app/
│   ├── api/
│   │   └── claude/
│   │       └── route.js    # API route for Claude calls
│   ├── globals.css         # Global styles
│   ├── layout.js           # Root layout
│   └── page.js             # Main app component
├── src/
│   └── components/
│       └── SuggestionCard.jsx
├── package.json
├── tailwind.config.js
└── next.config.js
```

## License

MIT
