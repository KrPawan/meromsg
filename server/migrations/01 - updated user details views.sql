CREATE OR REPLACE VIEW GuardianBasicDetailsView
AS
(SELECT
  G.id as userId,
  G.tenantId,
  G.firstName,
  G.lastName,
  O.id AS orgId,
  O.fullName AS orgFullName,
  O.shortName AS orgShortName,
  O.fullAddress AS orgFullAddress,
  O.currency,
  O.calendarType,
  COALESCE(AD.weekends, '[]') AS weekends
FROM Guardian G
INNER JOIN Org O ON O.tenantId = G.tenantId
LEFT JOIN AcademicDetails AD ON AD.tenantId = G.tenantId
);

CREATE OR REPLACE VIEW UserBasicDetailsView
AS
(SELECT
  U.id as userId,
  U.tenantId,
  U.firstName,
  U.lastName,
  U.imageUrl,
  COALESCE(UR.permissions, '[]') AS permissions,
  O.id AS orgId,
  O.fullName AS orgFullName,
  O.shortName AS orgShortName,
  O.fullAddress AS orgFullAddress,
  O.currency,
  O.calendarType,
  AD.noOfPeriods,
  COALESCE(AD.weekends, '[]') AS weekends
FROM User U
INNER JOIN Org O ON O.tenantId = U.tenantId
LEFT JOIN UserRoleMapping URM ON URM.userId = U.id AND URM.tenantId = U.tenantId
LEFT JOIN UserRole UR ON UR.id = URM.userRoleId AND URM.tenantId = U.tenantId
LEFT JOIN AcademicDetails AD ON AD.tenantId = U.tenantId
);