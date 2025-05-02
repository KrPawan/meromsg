export class UserType {
    static ADMIN = 0;
    static FACULTY = 1;
    static STUDENT = 2;
    static GUARDIAN = 3;
}

export class OAuthUserStatus {
    static ACTIVE = 1;
    static DISABLED = 2;
}

export class AccountStatus {
    static NONE = 0;
    static ACTIVE = 1;
    static DISABLED = 2;
}

export class InvitationStatus {
    static NOTINVITED = 0;
    static INVITED = 1;
}

export class AccountVerificationActionType {
    static NONE = 0;
    static INVITATION = 0;
    static RESETPASSWORD = 1;
}