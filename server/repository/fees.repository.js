import Database from "../db-config/database";
import { FeeComponent, FeeStructure } from "../models/fees.model";

export default class FeesRepository {

    constructor(user) {
        this.feeComponentTable = new Database("FeeComponent", FeeComponent, user);
        this.feeStructureTable = new Database("FeeStructure", FeeStructure, user);
    }

    async getAllFeeComponentsAsync() {
        return await this.feeComponentTable.fetchAsync();
    }

    async saveFeeComponentAsync(feeComponent) {
        return await this.feeComponentTable.insertAsync(feeComponent);
    }

    async updateFeeComponentAsync(id, feeComponent) {
        return await this.feeComponentTable.updateAsync(id, feeComponent);
    }

    async deleteFeeComponentAsync(id) {
        return await this.feeComponentTable.deleteAsync(id);
    }

    async getAllFeeStructuresAsync() {
        return await this.feeStructureTable.fetchAsync();
    }

    async saveFeeStructuresAsync(classId, feeStructures) {
        const existingFeeStructures = await this.feeStructureTable.fetchAsync({ "classId": { [Database.Operators.EQUALS]: classId } });
        const newFeeStructures = feeStructures.filter(fs => !fs.id);
        const deletedFeeStructures = existingFeeStructures.filter(efs => !feeStructures.some(fs => efs.id == fs.id));
        const updatedFeeStructures = feeStructures.filter(fs => {
            const efs = existingFeeStructures.find(f => f.id == fs.id);
            return efs && (efs.name != fs.name || efs.payFrequency != fs.payFrequency || efs.defaultAmount != fs.defaultAmount);
        });

        await this.feeStructureTable.insertBulkAsync(newFeeStructures);
        await this.feeStructureTable.updateBulkAsync(updatedFeeStructures);
        await this.feeStructureTable.deleteBulkByIdsAsync(deletedFeeStructures.map(fs => fs.id));

    }

    async deleteFeeStructuresAsync(classId) {
        return await this.feeStructureTable.deleteAsync(classId);
    }
}
