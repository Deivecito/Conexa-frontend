import { BrowserRouter, Routes, Route } from "react-router-dom";

import LoginEmail from "../pages/LoginEmail";
import MagicLogin from "../pages/MagicLogin";

function AppRouter() {

  return (

    <BrowserRouter>

      <Routes>

        <Route path="/login" element={<LoginEmail />} />

        <Route path="/magic-login" element={<MagicLogin />} />

      </Routes>

    </BrowserRouter>

  );

}

export default AppRouter;