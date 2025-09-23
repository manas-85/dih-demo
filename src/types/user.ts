export interface User {
    id: string;
    avatar?: string;
    email?: string;
    name?: string;
    plan?: string;
    password?: string;

    [key: string]: any;
}


export interface UserGridResponseDTO {
    data: UserGridDTO[];
    totalCount: number;
    page: number;
    pageSize: number;
    totalPages: number;
}

export interface UserGridDTO {
    id: string;
    firstName: string;
    fullName: string;
    lastName: string;
    phoneNo: string;
    email: string;
    jobTitle: string;
    team: string;
    isSystemAdmin: string;
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;
    updatedBy: string;
    isDeleted: boolean;
    lastActive: Date;
    lastLoginAt: Date | string;
}

export interface CreateUsersQueueRequest {
    firstName: string;
    lastName: string;
    email: string;
    isSystemAdmin: boolean;
    workspace: string | any;
    shouldInvite: boolean;
    workspaces: any;
}