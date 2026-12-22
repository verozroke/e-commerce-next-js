import { forwardRef } from 'react'
import { useLocation } from './next-navigation'

const Link = forwardRef<HTMLAnchorElement, any>(({ href, children, ...props }, ref) => {
  const { app } = useLocation()
  return <a ref={ref} href={`#/${app}${href}`} {...props}>{children}</a>
})
Link.displayName = 'Link'
export default Link
