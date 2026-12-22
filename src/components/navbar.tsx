import { UserButton, auth } from '@clerk/nextjs'
import { FC } from 'react'
import { MainNav } from './main-nav'
import StoreSwitcher from './store-switcher'
import { redirect } from 'next/navigation'
import db from '@/lib/prisma.db'
import { ModeToggle } from './mode-toggle'

interface navbarProps {

}

const navbar: FC<navbarProps> = async ({ }) => {


  const { userId } = auth()

  if (!userId) {
    redirect('/sign-in')
  }

  const stores = await db.store.findMany({
    where: {
      userId,
    }
  })



  return <div className="border-b">
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 lg:h-16 lg:flex-nowrap lg:py-0">
      <StoreSwitcher items={stores} />
      <MainNav className='order-last w-full lg:order-none lg:w-auto' />
      <div className='ml-auto flex items-center space-x-4'>
        <ModeToggle />
        <UserButton afterSignOutUrl='/' />
      </div>
    </div>
  </div>
}

export default navbar
