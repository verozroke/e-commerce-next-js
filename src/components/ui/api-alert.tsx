"use client"

import { Copy, Server } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "./alert"
import { Badge, BadgeProps } from "./badge"
import { Button } from "./button"
import toast from "react-hot-toast"
import { copyText } from "@/lib/utils"

interface ApiAlertProps {
  title: string
  description: string
  variant: "public" | "admin"
}


const textMap: Record<ApiAlertProps["variant"], string> = {
  public: "открытый",
  admin: "только админ"
}

const variantMap: Record<ApiAlertProps["variant"], BadgeProps['variant']> = {
  public: 'secondary',
  admin: 'destructive'
}


export const ApiAlert: React.FC<ApiAlertProps> = ({
  title,
  description,
  variant = 'public'
}) => {

  const onCopy = async (description: string) => {
    if (await copyText(description)) toast.success('Адрес скопирован')
    else toast.error('Не удалось скопировать')
  }

  return (
    <Alert >
      <Server className="h-4 w-4 mt-1" />
      <AlertTitle className='flex items-center gap-x-2'>
        {title}
        <Badge variant={variantMap[variant]}>{textMap[variant]}</Badge>
      </AlertTitle>
      <AlertDescription className="mt-4 flex items-center justify-between gap-3">
        <code className="relative min-w-0 break-all rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold">
          {description}
        </code>
        <Button variant='outline' size='icon' className='shrink-0' aria-label='Скопировать адрес' onClick={() => onCopy(description)}>
          <Copy className='h-4 w-4' />
        </Button>
      </AlertDescription>
    </Alert>
  )
}
