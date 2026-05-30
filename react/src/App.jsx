import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Panel1Upload from './pages/Panel1Upload';
import Panel2AdminReview from './pages/Panel2AdminReview';
import Panel3OwnerReview from './pages/Panel3OwnerReview';
import Panel4FinalCheck from './pages/Panel4FinalCheck';
import './App.css';

function App() {
  //fitshield_job_001
  return (
    <BrowserRouter>
      <Navbar />
      <div className='main-content'>
        <Routes>
          <Route path='/' element={<Navigate to='/onboarding' />} />
          <Route path='/onboarding' element={<Panel1Upload />} />
          <Route path='/admin/review/:job_id' element={<Panel2AdminReview />} />
          <Route path='/dashboard/menu' element={<Panel3OwnerReview />} />
          <Route path='/admin/final/:job_id' element={<Panel4FinalCheck />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
