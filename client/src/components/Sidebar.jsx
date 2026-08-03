import React, { useState } from 'react'
import { useAppContext } from '../Context/AppContext'
import {assets} from '../assets/assets'
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'react-hot-toast';

const Sidebar = ({ isMenuOpen, setIsMenuOpen}) => {
  const {chats,setSelectedChat,theme,setTheme,user, navigate, createNewChat, axios, setChats, fetchUsersChats, setToken, token} = useAppContext()
  const [search, setSearch] = useState('')

  const logout=()=>{
    localStorage.removeItem('token')
    setToken(null)
    toast.success('Logged out successfully')
    
  }
   const deleteChat = async (e, chatId) => {
        try {
            e.stopPropagation()
            const confirm = window.confirm('Are you sure you want to delete this chat?')
            if(!confirm) return
            const { data } = await axios.post('/api/chat/delete', {chatId}, {
                headers: { Authorization: token } })
            if(data.success){
                setChats(prev => prev.filter(chat => chat._id !== chatId))
                await fetchUsersChats()
                toast.success(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }
  
  return (
    // 👇 FIX 1: Changed the sliding logic to work on ALL screens, and added z-20 so it stays on top
    <div className={`flex flex-col h-screen min-w-72 p-5 dark:bg-gradient-to-b from-[#242124]/30 to-[#000000]/30 border-r border-[#80609F]/30 backdrop-blur-3xl transition-all duration-500 absolute left-0 top-0 z-20 ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      
      {/*Logo */}
      <img src={theme === 'dark' ? assets.logo_full : assets.logo_full_dark} alt="" className='w-full max-w-48' />
      
      {/*New Chat Button */}
      <button onClick={createNewChat} className='flex items-center justify-center w-full gap-2 py-2.5 mt-10 bg-purple-600 hover:bg-purple-700 dark:bg-purple-500 dark:hover:bg-purple-400 text-white transition-colors text-sm font-medium rounded-lg cursor-pointer shadow-sm'>
     New Chat
</button>
      
      {/* Search Conversations*/}
      <div className='flex items-center gap-2 p-3 mt-4 border border-gray-400 dark:border-white/20 rounded-md'>
       <img src={assets.search_icon} className='w-4 not-dark:invert' alt="" />
       <input onChange={(e)=>setSearch(e.target.value)} type="text" placeholder='Search conversation' className='text-xs placeholder:text-gray-400 outline-none'/>
      </div>
      
      {/*Recent Chats*/}
      {chats.length > 0 && <p className='mt-4 text-sm'>Recent Chats</p>}
      <div>
          {
              chats.filter((chat)=> chat.messages[0] ? chat.messages[0]?.content.toLowerCase().includes(search.toLowerCase()): chat.name.toLowerCase().includes(search.toLowerCase())).map((chat)=>(
                  <div onClick={()=>{navigate('/'); setSelectedChat(chat); setIsMenuOpen(false)}} key={chat._id} className='p-2 px-4 dark:bg-[#57317C]/10 border border-gray-300 dark:border-[#80609F]/15 rounded-md cursor-pointer flex justify-between group'>
                      <div>
                          <p className='truncate w-full'>
                              {chat.messages.length > 0 ? chat.messages[0].content.slice(0,32):chat.name}
                          </p>
                          <p className='text-xs text-gray-500 dark:text-[#B1A6C0]'>{formatDistanceToNow(new Date(chat.updatedAt), { addSuffix: true })}</p>
                     </div>
                     <img src={assets.bin_icon} className='hidden group-hover:block w-4 cursor-pointer not-dark:invert' alt="" onClick={e=> toast.promise(deleteChat(e, chat._id),{loading:'deleting...'})}/>
                     </div>
              ))
          }
      </div>
      
       {/* Community Images */}
      <div onClick={()=>{navigate('/community');setIsMenuOpen(false)}} className='flex items-center gap-2 p-3 mt-4 border border-gray-300 dark:border-white/15 rounded-md cursor-pointer hover:scale-103 transition-all'>
          <img src={assets.gallery_icon} className='w-4.5 not-dark:invert' alt=""/>
          <div className='flex flex-col text-sm'>
              <p> Community Images</p>
          </div>
          </div>
          
      {/* Credit Purchase Option */}
      <div onClick={()=>{navigate('/credits');setIsMenuOpen(false)}} className='flex items-center gap-2 p-3 mt-4 border border-gray-300 dark:border-white/15 rounded-md cursor-pointer hover:scale-103 transition-all'>
          <img src={assets.diamond_icon} className='w-4.5 dark:invert' alt=""/>
          <div className='flex flex-col text-sm'>
              <p> Credits : {user?.credits}</p>
              <p className='text-xs text-gray-400'>Purchase credits to use Chat With Me</p>
          </div>
      </div>
      
      {/*Dark Mode Toggle */}
      <div className='flex items-center justify-between gap-2 p-3 mt-4 border border-gray-300 dark:border-white/15 rounded-md cursor-pointer hover:scale-103 transition-all'>
              <div className='flex items-center gap-2 text-sm'>
                  <img src={assets.theme_icon} className='w-4 not-dark:invert' alt="" />
              <p> Dark Mode</p>
          </div>
          <label className='relative inline-flex cursor-pointer'>
              <input 
  onChange={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
  type="checkbox" 
  className="sr-only peer"
  checked={theme === 'dark'}
/>
              <div className='w-9 h-5 bg-gray-400 rounded-full peer-checked:bg-purple-600 transition-all'>
              </div>
              <span className='absolute left-1 top-1 w-3 h-3 bg-white rounded-full transition-transform peer-checked:translate-x-4'></span>
          </label>
          </div>
          
          {/* User Account */}
          <div className='flex items-center gap-2 p-3 mt-4 border border-gray-300 dark:border-white/15 rounded-md cursor-pointer group'>
          <img src={assets.user_icon} className='w-7 rounded-full' alt=""/>
              <p className='flex-1 text-sm dark:text-primary truncate'> {user ? user.name : 'Login your account'}</p>
          {user && <img onClick={logout} src={assets.logout_icon} className='h-5 cursor-pointer hidden not-dark:invert group-hover:block'/>}       
          </div>
          
      {/* 👇 FIX 2: Removed 'md:hidden' so the close button shows on desktop too! */}
      {/* This should be at the top right of sidebar */}
<img 
  onClick={() => setIsMenuOpen(false)} 
  src={assets.menu_icon} 
  className='absolute top-3 right-3 w-8 h-8 cursor-pointer not-dark:invert' 
  alt="Close" 
/>  
    </div>
  )
}

export default Sidebar