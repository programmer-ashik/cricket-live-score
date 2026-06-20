import React from "react";
import { useSocket } from "../../hooks/useSocket";
import { Badge } from "../ui/Badge";

export const Header = () => {
  const { isConnected } = useSocket();

  return (
    <header className='bg-sport-darker/80 backdrop-blur-md border-b border-sport-border px-6 py-3'>
      <div className='flex justify-between items-center'>
        <div className='flex items-center gap-3'>
          <div className='w-2 h-2 rounded-full bg-green-500 animate-pulse' />
          <span className='text-sm text-slate-400'>LIVE BROADCAST SYSTEM</span>
        </div>
        <div className='flex items-center gap-4'>
          <Badge variant={isConnected ? "success" : "danger"}>
            {isConnected ? "SOCKET CONNECTED" : "SOCKET DISCONNECTED"}
          </Badge>
          <div className='text-right'>
            <p className='text-xs text-slate-500'>PRODUCTION READY</p>
            <p className='text-xs text-sport-accent'>v1.0.0</p>
          </div>
        </div>
      </div>
    </header>
  );
};
