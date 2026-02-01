/*
 * SPDX-License-Identifier: Apache-2.0
 */

import { Context, Contract, Info, Returns, Transaction } from 'fabric-contract-api';
import { Usps } from './usps';

@Info({title: 'UspsContract', description: 'My Smart Contract' })
export class UspsContract extends Contract {

    @Transaction(false)
    @Returns('boolean')
    public async uspsExists(ctx: Context, uspsId: string): Promise<boolean> {
        const buffer = await ctx.stub.getState(uspsId);
        return (!!buffer && buffer.length > 0);
    }

    @Transaction()
    public async createUsps(ctx: Context, uspsId: string, value: string): Promise<void> {
        const exists = await this.uspsExists(ctx, uspsId);
        if (exists) {
            throw new Error(`The usps ${uspsId} already exists`);
        }
        const usps = new Usps();
        usps.value = value;
        const buffer = Buffer.from(JSON.stringify(usps));
        await ctx.stub.putState(uspsId, buffer);
    }

    @Transaction(false)
    @Returns('Usps')
    public async readUsps(ctx: Context, uspsId: string): Promise<Usps> {
        const exists = await this.uspsExists(ctx, uspsId);
        if (!exists) {
            throw new Error(`The usps ${uspsId} does not exist`);
        }
        const buffer = await ctx.stub.getState(uspsId);
        const usps = JSON.parse(buffer.toString()) as Usps;
        return usps;
    }

    @Transaction()
    public async updateUsps(ctx: Context, uspsId: string, newValue: string): Promise<void> {
        const exists = await this.uspsExists(ctx, uspsId);
        if (!exists) {
            throw new Error(`The usps ${uspsId} does not exist`);
        }
        const usps = new Usps();
        usps.value = newValue;
        const buffer = Buffer.from(JSON.stringify(usps));
        await ctx.stub.putState(uspsId, buffer);
    }

    @Transaction()
    public async deleteUsps(ctx: Context, uspsId: string): Promise<void> {
        const exists = await this.uspsExists(ctx, uspsId);
        if (!exists) {
            throw new Error(`The usps ${uspsId} does not exist`);
        }
        await ctx.stub.deleteState(uspsId);
    }

}
