export interface MenuItem {
  id: number
  name: string
  parentId: number | null
}

export interface NewMenuItem {
  name: string
  parentId: number | null
}

export interface MenuNode {
  id: string
  name: string
  submenus?: MenuNode[]
}
