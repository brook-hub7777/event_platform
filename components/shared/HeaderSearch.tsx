"use client"

import { usePathname } from "next/navigation"
import CategoryFilter from "./CategoryFilter"
import Search from "./Search"

const HeaderSearch = () => {
  const pathname = usePathname()

  if (pathname !== "/") return null

  return (
    <div className="order-3 flex w-full gap-3 md:order-none md:mx-2 md:min-w-0 md:max-w-[720px] md:flex-1">
      <div className="min-w-0 flex-1">
        <Search />
      </div>
      <div className="w-[150px] shrink-0 sm:w-[190px] md:w-[220px]">
        <CategoryFilter />
      </div>
    </div>
  )
}

export default HeaderSearch
