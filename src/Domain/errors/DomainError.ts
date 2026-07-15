export abstract class DomainError extends Error {
  constructor(message: string) {
    super(message)
    this.name = new.target.name
    Object.setPrototypeOf(this, new.target.prototype)
  }
}

export class DuplicateNameError extends DomainError {
  constructor(name: string) {
    super(`A menu item with name "${name}" already exists.`)
  }
}

export class ParentNotFoundError extends DomainError {
  constructor(parentId: number) {
    super(`Parent menu item with id "${parentId}" does not exist.`)
  }
}

export class MenuItemNotFoundError extends DomainError {
  constructor(id: number) {
    super(`Menu item with id "${id}" does not exist.`)
  }
}
