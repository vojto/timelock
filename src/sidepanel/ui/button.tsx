import type { ButtonHTMLAttributes } from "react"

/*
 * The app's button. "primary" is the big filled one, "secondary" is outlined,
 * "link" looks like plain text.
 */

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "link"
}

export function Button({ variant = "secondary", className = "", ...rest }: Props) {
  return <button className={`button ${variant} ${className}`} {...rest} />
}
