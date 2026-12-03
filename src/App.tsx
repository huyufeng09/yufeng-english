import { Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { DashboardPage } from "./pages/DashboardPage";
import { ListeningPage } from "./pages/ListeningPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ProfilePage } from "./pages/ProfilePage";
import { ReadingPage } from "./pages/ReadingPage";
import { ReviewPage } from "./pages/ReviewPage";
import { StatisticsPage } from "./pages/StatisticsPage";
import { VocabularyPage } from "./pages/VocabularyPage";

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="vocabulary" element={<VocabularyPage />} />
        <Route path="listening" element={<ListeningPage />} />
        <Route path="reading" element={<ReadingPage />} />
        <Route path="review" element={<ReviewPage />} />
        <Route path="statistics" element={<StatisticsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
