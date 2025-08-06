import { Constants } from "../models";

export default class FeeStructureHelper {
    static buildFeeStructures(classesData, feeComponentsData, feeStructuresData) {
        classesData.forEach(cls => {
            const feeStructures = feeStructuresData.filter(fs => fs.classId == cls.id);
            if (feeStructures.length > 0) {
                cls.feeStructures = feeStructures.map(fs => {
                    return {
                        ...fs,
                        payFrequencyName: Constants.PayFequency.find(pf => pf.id == fs.payFrequency).name,
                    }
                });
            } else {
                cls.feeStructures = feeComponentsData.filter(fc => fc.isApplicableForAll).map(fc => {
                    return {
                        classId: cls.id,
                        feeComponentId: fc.id,
                        name: fc.name,
                        payFrequency: fc.payFrequency,
                        payFrequencyName: Constants.PayFequency.find(pf => pf.id == fc.payFrequency).name,
                        amount: fc.amount,
                    }
                });
            }
        });

        return classesData;
    }
}