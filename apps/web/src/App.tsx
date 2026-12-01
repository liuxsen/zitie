import { Link, Route, Routes } from "react-router-dom";
import { TemplateHubPage } from "./pages/TemplateHubPage";
import { EditPage } from "./pages/EditPage";
import { ViewPage } from "./pages/ViewPage";

function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="layout">
      <header className="header">
        <div>
          <Link to="/" style={{ color: "inherit" }}>
            <h1>帖生成器</h1>
          </Link>
          <p className="tagline">田字格 · 拼音 · 数字 · 英文 · 免登录 · 无字数限制</p>
        </div>
        <nav className="header-nav">
          <Link to="/">模板中心</Link>
        </nav>
      </header>
      {children}
    </div>
  );
}

export function App() {
  return (
    <Routes>
      <Route path="/edit/:slug" element={<EditPage />} />
      <Route
        path="/"
        element={
          <SiteShell>
            <TemplateHubPage />
          </SiteShell>
        }
      />
      <Route
        path="/hub"
        element={
          <SiteShell>
            <TemplateHubPage />
          </SiteShell>
        }
      />
      <Route
        path="/view/:id"
        element={
          <SiteShell>
            <ViewPage />
          </SiteShell>
        }
      />
    </Routes>
  );
}