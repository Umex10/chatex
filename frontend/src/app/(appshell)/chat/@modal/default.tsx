"use client"

import { Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';

import CreateChatDialog from '@/components/chat/CreateChatDialog';

const DefaultChatView = () => {

  return (
    <div className='w-full h-full flex flex-col items-center justify-center gap-4'>

      <Mail className='w-30 h-30 rounded-full bg-signal text-ink p-5'></Mail>

      <div className='w-full flex flex-col items-center'>
        <h3 className='text-5xl font-bold'>Chat</h3>
        <p className='text-xl text-center text-muted-foreground'>Pick a conversation on the left or start a new one.</p>
      </div>

      <CreateChatDialog>
        <Button variant="outline" className='bg-transparent text-xl'>
          New Chat
        </Button>
      </CreateChatDialog>

    </div>
  )
}

export default DefaultChatView