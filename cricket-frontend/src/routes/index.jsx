import React from 'react';
import { Routes, Route } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import Dashboard from '../pages/dashboard/Dashboard';
import LiveMatchControl from '../control-panel/LiveMatchControl';
import Teams from '../pages/teams/Teams';
import Players from '../pages/players/Players';
import Matches from '../pages/matches/Matches';
import Tournaments from '../pages/tournaments/Tournaments';
import OverlayManager from '../pages/overlays/OverlayManager';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout><Dashboard /></MainLayout>} />
      <Route path="/matches" element={<MainLayout><Matches /></MainLayout>} />
      <Route path="/matches/:matchId/control" element={<MainLayout><LiveMatchControl /></MainLayout>} />
      <Route path="/teams" element={<MainLayout><Teams /></MainLayout>} />
      <Route path="/players" element={<MainLayout><Players /></MainLayout>} />
      <Route path="/tournaments" element={<MainLayout><Tournaments /></MainLayout>} />
      <Route path="/overlay/:type" element={<OverlayManager />} />
    </Routes>
  );
}