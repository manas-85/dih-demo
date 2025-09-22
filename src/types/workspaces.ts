export class WorkspacesListDTO {
    workspaces?: Workspace[];

    constructor(workspaces: Workspace[] = []) {
        this.workspaces = workspaces.map(w => new Workspace(w));
    }
}

export class Workspace {
    id?: number;
    name?: string;
    isDeleted?: boolean;

    constructor(data?: Partial<Workspace>) {
        this.id = data?.id ?? 0;
        this.name = data?.name ?? '';
        this.isDeleted = data?.isDeleted ?? false;
    }
}
