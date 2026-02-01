/*
 * SPDX-License-Identifier: Apache-2.0
 */

import { Context, Contract, Info, Returns, Transaction } from 'fabric-contract-api';
import { Uspstest } from './uspstest';

@Info({title: 'UspstestContract', description: 'My Smart Contract' })
export class UspstestContract extends Contract {

    @Transaction(false)
    @Returns('boolean')
    public async uspstestExists(ctx: Context, uspstestId: string): Promise<boolean> {
        const buffer = await ctx.stub.getState(uspstestId);
        return (!!buffer && buffer.length > 0);
    }

    @Transaction()
    public async createUspstest(ctx: Context, uspstestId: string, value: string): Promise<void> {
        const exists = await this.uspstestExists(ctx, uspstestId);
        if (exists) {
            throw new Error(`The uspstest ${uspstestId} already exists`);
        }
        const uspstest = new Uspstest();
        uspstest.value = value;
        const buffer = Buffer.from(JSON.stringify(uspstest));
        await ctx.stub.putState(uspstestId, buffer);
    }

    @Transaction(false)
    @Returns('Uspstest')
    public async readUspstest(ctx: Context, uspstestId: string): Promise<Uspstest> {
        const exists = await this.uspstestExists(ctx, uspstestId);
        if (!exists) {
            throw new Error(`The uspstest ${uspstestId} does not exist`);
        }
        const buffer = await ctx.stub.getState(uspstestId);
        const uspstest = JSON.parse(buffer.toString()) as Uspstest;
        return uspstest;
    }

    @Transaction()
    public async updateUspstest(ctx: Context, uspstestId: string, newValue: string): Promise<void> {
        const exists = await this.uspstestExists(ctx, uspstestId);
        if (!exists) {
            throw new Error(`The uspstest ${uspstestId} does not exist`);
        }
        const uspstest = new Uspstest();
        uspstest.value = newValue;
        const buffer = Buffer.from(JSON.stringify(uspstest));
        await ctx.stub.putState(uspstestId, buffer);
    }

    @Transaction()
    public async deleteUspstest(ctx: Context, uspstestId: string): Promise<void> {
        const exists = await this.uspstestExists(ctx, uspstestId);
        if (!exists) {
            throw new Error(`The uspstest ${uspstestId} does not exist`);
        }
        await ctx.stub.deleteState(uspstestId);
    }

}
