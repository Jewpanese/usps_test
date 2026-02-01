/*
 * SPDX-License-Identifier: Apache-2.0
 */

import { Context } from 'fabric-contract-api';
import { ChaincodeStub, ClientIdentity } from 'fabric-shim';
import { UspstestContract } from '.';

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

describe('UspstestContract', () => {

    let contract: UspstestContract;
    let ctx: TestContext;

    beforeEach(() => {
        contract = new UspstestContract();
        ctx = new TestContext();
        ctx.stub.getState.withArgs('1001').resolves(Buffer.from('{"value":"uspstest 1001 value"}'));
        ctx.stub.getState.withArgs('1002').resolves(Buffer.from('{"value":"uspstest 1002 value"}'));
    });

    describe('#uspstestExists', () => {

        it('should return true for a uspstest', async () => {
            await contract.uspstestExists(ctx, '1001').should.eventually.be.true;
        });

        it('should return false for a uspstest that does not exist', async () => {
            await contract.uspstestExists(ctx, '1003').should.eventually.be.false;
        });

    });

    describe('#createUspstest', () => {

        it('should create a uspstest', async () => {
            await contract.createUspstest(ctx, '1003', 'uspstest 1003 value');
            ctx.stub.putState.should.have.been.calledOnceWithExactly('1003', Buffer.from('{"value":"uspstest 1003 value"}'));
        });

        it('should throw an error for a uspstest that already exists', async () => {
            await contract.createUspstest(ctx, '1001', 'myvalue').should.be.rejectedWith(/The uspstest 1001 already exists/);
        });

    });

    describe('#readUspstest', () => {

        it('should return a uspstest', async () => {
            await contract.readUspstest(ctx, '1001').should.eventually.deep.equal({ value: 'uspstest 1001 value' });
        });

        it('should throw an error for a uspstest that does not exist', async () => {
            await contract.readUspstest(ctx, '1003').should.be.rejectedWith(/The uspstest 1003 does not exist/);
        });

    });

    describe('#updateUspstest', () => {

        it('should update a uspstest', async () => {
            await contract.updateUspstest(ctx, '1001', 'uspstest 1001 new value');
            ctx.stub.putState.should.have.been.calledOnceWithExactly('1001', Buffer.from('{"value":"uspstest 1001 new value"}'));
        });

        it('should throw an error for a uspstest that does not exist', async () => {
            await contract.updateUspstest(ctx, '1003', 'uspstest 1003 new value').should.be.rejectedWith(/The uspstest 1003 does not exist/);
        });

    });

    describe('#deleteUspstest', () => {

        it('should delete a uspstest', async () => {
            await contract.deleteUspstest(ctx, '1001');
            ctx.stub.deleteState.should.have.been.calledOnceWithExactly('1001');
        });

        it('should throw an error for a uspstest that does not exist', async () => {
            await contract.deleteUspstest(ctx, '1003').should.be.rejectedWith(/The uspstest 1003 does not exist/);
        });

    });

});
