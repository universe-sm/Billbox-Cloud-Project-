import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./Login";
import Dashboard from "./dashboard";
import Upload from "./upload";
import Bills from "./MyBills";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/MyBills" element={<Bills />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;