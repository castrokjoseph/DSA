import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "@/components/Layout";
import Home from "@/pages/Home";
import AlgorithmList from "@/pages/AlgorithmList";
import AlgorithmCategory from "@/pages/AlgorithmCategory";
import AlgorithmVisualization from "@/pages/AlgorithmVisualization";
import LearningPath from "@/pages/LearningPath";
import Settings from "@/pages/Settings";

export default function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/algorithms" element={<AlgorithmList />} />
          <Route path="/algorithms/:category" element={<AlgorithmCategory />} />
          <Route path="/algorithm/:id" element={<AlgorithmVisualization />} />
          <Route path="/learning" element={<LearningPath />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Layout>
    </Router>
  );
}
