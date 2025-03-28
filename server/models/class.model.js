export class Class {
    static Columns = ['id', 'tenantid', 'identifier', 'name', 'createdby', 'createdon', 'updatedby', 'updatedon'];
    static PrimaryKey = 'id';
}

export class Section {
    static Columns = ['id', 'tenantid', 'classid', 'name', 'createdby', 'createdon', 'updatedby', 'updatedon'];
    static PrimaryKey = 'id';
}