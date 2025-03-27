export class Class {
    static Columns = ['id', 'tenantid', 'identifier', 'name', 'createdby', 'createdon', 'updatedby', 'updatedon'];
    static PrimaryKey = 'id';
}

export class Section {
    static Columns = ['id', 'tenantid', 'identifier', 'classid', 'name', 'createdby', 'createdon', 'updatedby', 'updatedon'];
    static PrimaryKey = 'id';
}