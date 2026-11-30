import { Link2 } from "lucide-react"
import { createRoot } from "react-dom/client"
import { request } from "./api"
import { Panel } from "./panel"
import "./styles.css"

function App() {
  return (
    <>
      <header>
        <div className="header-inner">
          <strong>
            <Link2 aria-hidden="true" size={24} /> Go / Dev. Community Mauá
          </strong>
        </div>
      </header>
      <main>
        <Panel request={request} />
      </main>
    </>
  )
}

const root = document.getElementById("root")
if (root) createRoot(root).render(<App />)
