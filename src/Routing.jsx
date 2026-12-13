import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./components/Shared/AuthContext";
import { ToastProvider } from "./components/Shared/Toast";
import Layout from "./components/Shared/Layout";
import ProtectedRoute from "./components/Shared/ProtectedRoute";
import Login from "./pages/Login";
import Overview from "./pages/Overview";
import Projects from "./pages/Projects";
import ProjectEditor from "./pages/ProjectEditor";
import Categories from "./pages/Categories";
import Tools from "./pages/Tools";
import Gallery from "./pages/Gallery";
import Faq from "./pages/Faq";
import Privacy from "./pages/Privacy";
import Messages from "./pages/Messages";
import Links from "./pages/Links";
import "./components/Shared/Dashboard.css";

/*
  ALL THE PAGES OF THE DASHBOARD  (one <Route> per page)
  To add a page: make pages/MyPage.js, add a <Route> here, and a line in NAV inside components/Shared/Layout.jsx.
*/
function Routing() {
  return (
    <HashRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
              <Route index element={<Overview />} />
              <Route path="projects" element={<Projects />} />
              <Route path="projects/new" element={<ProjectEditor />} />
              <Route path="projects/:id" element={<ProjectEditor />} />
              <Route path="categories" element={<Categories />} />
              <Route path="tools" element={<Tools />} />
              <Route path="gallery" element={<Gallery />} />
              <Route path="faq" element={<Faq />} />
              <Route path="privacy" element={<Privacy />} />
              <Route path="messages" element={<Messages />} />
              <Route path="links" element={<Links />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </HashRouter>
  );
}

export default Routing;
