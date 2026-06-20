import React from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

export const Layout = ({ children }) => {
  return (
    <div className='min-h-screen bg-sport-dark'>
      <Sidebar />
      <div className='ml-[280px]'>
        <Header />
        <main className='p-6'>{children}</main>
      </div>
    </div>
  );
};
