/*
 * SPDX-License-Identifier: Apache-2.0
 */

import { Context } from 'fabric-contract-api';
import { ChaincodeStub, ClientIdentity } from 'fabric-shim';
import { UspsContract } from '.';

import * as chai from 'chai';
import * as chaiAsPromised from 'chai-as-promised';
import * as sinon from 'sinon';
import * as sinonChai from 'sinon-chai';
import winston = require('winston');

chai.should();
chai.use(chaiAsPromised);
chai.use(sinonChai);

class TestContext implements Context {
    public stub: sinon.SinonStubbedInstance<ChaincodeStub> = sinon.createStubInstance(ChaincodeStub);
    public clientIdentity: sinon.SinonStubbedInstance<ClientIdentity> = sinon.createStubInstance(ClientIdentity);
    public logging = {
        getLogger: sinon.stub().returns(sinon.createStubInstance(winston.createLogger().constructor)),
        setLevel: sinon.stub(),
     };
}

describe('UspsContract', () => {

    let contract: UspsContract;
    let ctx: TestContext;

    beforeEach(() => {
        contract = new UspsContract();
        ctx = new TestContext();
        ctx.stub.getState.withArgs('1001').resolves(Buffer.from('{"value":"usps 1001 value"}'));
        ctx.stub.getState.withArgs('1002').resolves(Buffer.from('{"value":"usps 1002 value"}'));
    });

    describe('#uspsExists', () => {

        it('should return true for a usps', async () => {
            await contract.uspsExists(ctx, '1001').should.eventually.be.true;
        });

        it('should return false for a usps that does not exist', async () => {
            await contract.uspsExists(ctx, '1003').should.eventually.be.false;
        });

    });

    describe('#createUsps', () => {

        it('should create a usps', async () => {
            await contract.createUsps(ctx, '1003', 'usps 1003 value');
            ctx.stub.putState.should.have.been.calledOnceWithExactly('1003', Buffer.from('{"value":"usps 1003 value"}'));
        });

        it('should throw an error for a usps that already exists', async () => {
            await contract.createUsps(ctx, '1001', 'myvalue').should.be.rejectedWith(/The usps 1001 already exists/);
        });

    });

    describe('#readUsps', () => {

        it('should return a usps', async () => {
            await contract.readUsps(ctx, '1001').should.eventually.deep.equal({ value: 'usps 1001 value' });
        });

        it('should throw an error for a usps that does not exist', async () => {
            await contract.readUsps(ctx, '1003').should.be.rejectedWith(/The usps 1003 does not exist/);
        });

    });

    describe('#updateUsps', () => {

        it('should update a usps', async () => {
            await contract.updateUsps(ctx, '1001', 'usps 1001 new value');
            ctx.stub.putState.should.have.been.calledOnceWithExactly('1001', Buffer.from('{"value":"usps 1001 new value"}'));
        });

        it('should throw an error for a usps that does not exist', async () => {
            await contract.updateUsps(ctx, '1003', 'usps 1003 new value').should.be.rejectedWith(/The usps 1003 does not exist/);
        });

    });

    describe('#deleteUsps', () => {

        it('should delete a usps', async () => {
            await contract.deleteUsps(ctx, '1001');
            ctx.stub.deleteState.should.have.been.calledOnceWithExactly('1001');
        });

        it('should throw an error for a usps that does not exist', async () => {
            await contract.deleteUsps(ctx, '1003').should.be.rejectedWith(/The usps 1003 does not exist/);
        });

    });

});
