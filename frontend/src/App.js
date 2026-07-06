import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import Home from "@/pages/Home";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
      </BrowserRouter>
      <Toaster
        position="bottom-right"
        theme="light"
        toastOptions={{
          style: {
            background: "#F3EEDC",
            border: "2px solid #231F1A",
            borderRadius: 0,
            color: "#231F1A",
            fontFamily: "'JetBrains Mono', monospace",
            boxShadow: "4px 4px 0 #231F1A",
          },
        }}
      />
    </div>
  );
}

export default App;
