CREATE VIEW UserBasicView
AS
SELECT
  U.id as userId,
  U.tenantId,
  U.firstName,
  U.lastName,
  COALESCE(UR.permissions, '[]') AS permissions,
  O.id AS orgId,
  O.fullName AS orgFullName,
  O.shortName AS orgShortName,
  AD.noOfPeriods,
  AD.weekends
FROM User U
INNER JOIN Org O ON O.tenantId = U.tenantId
LEFT JOIN UserRoleMapping URM ON URM.userId = u.id AND URM.tenantId = U.tenantId
LEFT JOIN UserRole UR ON UR.id = URM.userRoleId AND URM.tenantId = U.tenantId
LEFT JOIN AcademicDetails AD ON AD.tenantId = U.tenantId