import { useState } from 'react'
import Home from './components/Home'
import RecipePage from './components/RecipePage'
import Glossary from './components/Glossary'
import { byId } from './lib/data'
import { useRoute } from './lib/hooks'

export default function App() {
  const { path, params } = useRoute()
  const [glossary, setGlossary] = useState(false)
  const m = /^\/recette\/(.+)$/.exec(path)
  const recipe = m && byId[decodeURIComponent(m[1])]

  return (
    <>
      <a className="skip" href="#contenu" onClick={(e) => { e.preventDefault(); document.querySelector('main')?.focus() }}>
        Aller au contenu
      </a>
      {recipe ? (
        <RecipePage r={recipe} />
      ) : m ? (
        <main className="introuvable" id="contenu" tabIndex={-1}>
          <h1>Cette recette n'est pas (encore) dans les cahiers.</h1>
          <a href="#/">← Retour aux recettes</a>
        </main>
      ) : (
        <Home params={params} onGlossary={() => setGlossary(true)} />
      )}
      <footer className="pied">
        <p>
          Transcrit des cahiers de Teta Hend, scannés par les cousins. Le texte est recopié tel qu'elle l'a écrit,
          fautes et abréviations comprises ; en cas de doute, la page originale fait foi.
        </p>
        <p>Photos d'illustration : Wikimedia Commons, crédit et licence sur chaque recette.</p>
        <button type="button" className="btn-texte" onClick={() => setGlossary(true)}>Ses mesures : verre, tasse…</button>
      </footer>
      <Glossary open={glossary} onClose={() => setGlossary(false)} />
    </>
  )
}
