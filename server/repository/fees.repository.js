import Database from "../db-config/database";
import { FeeComponent, FeeStructure } from "../models";

export default class FeesRepository {

    constructor(user) {
        this.feeComponentTable = new Database(FeeComponent, user);
        this.feeStructureTable = new Database(FeeStructure, user);
    }

    async getAllFeeComponentsAsync() {
        const feeComponents = await this.feeComponentTable.fetchAsync();
        feeComponents.forEach(fc => {
            fc.occurances = JSON.parse(fc.occurances);
        });

        return feeComponents;
    }

    async saveFeeComponentAsync(feeComponent) {
        feeComponent.occurances = JSON.stringify(feeComponent.occurances);
        return await this.feeComponentTable.insertAsync(feeComponent);
    }

    async updateFeeComponentAsync(id, feeComponent) {
        feeComponent.occurances = JSON.stringify(feeComponent.occurances);
        return await this.feeComponentTable.updateAsync(id, feeComponent);
    }

    async deleteFeeComponentAsync(id) {
        return await this.feeComponentTable.deleteAsync(id);
    }

    async getAllFeeStructuresAsync() {
        return await this.feeStructureTable.fetchAsync();
    }

    async getClassFeeStructuresAsync(classId) {
        const feeStructures = await this.feeStructureTable.fetchAsync({ "classId": { [Database.Operators.EQUALS]: classId } });
        const feeComponents = await this.getAllFeeComponentsAsync();
        feeStructures.forEach(feeStructure => {
            // Only try to find feeComponent if feeComponentId is not null
            if (feeStructure.feeComponentId) {
                const feeComponent = feeComponents.find(fc => fc.id == feeStructure.feeComponentId);
                if (feeComponent)
                    feeStructure.occurances = feeComponent.occurances;
            }
        })

        return {
            feeStructures: feeStructures,
            feeComponents: feeComponents
        };
    }

    async saveFeeStructuresAsync(classId, feeStructures) {
        const existingFeeStructures = await this.feeStructureTable.fetchAsync({ "classId": { [Database.Operators.EQUALS]: classId } });
        const newFeeStructures = feeStructures.filter(fs => !fs.id);
        const deletedFeeStructures = existingFeeStructures.filter(efs => !feeStructures.some(fs => efs.id == fs.id));
        const updatedFeeStructures = feeStructures.filter(fs => {
            const efs = existingFeeStructures.find(f => f.id == fs.id);
            return efs && (efs.name != fs.name || efs.payFrequency != fs.payFrequency || efs.amount != fs.amount);
        });

        await this.feeStructureTable.insertBulkAsync(newFeeStructures);
        await this.feeStructureTable.updateBulkAsync(updatedFeeStructures);
        await this.feeStructureTable.deleteBulkByIdsAsync(deletedFeeStructures.map(fs => fs.id));

    }

    async deleteFeeStructuresAsync(classId) {
        return await this.feeStructureTable.deleteAsync(classId);
    }
}
