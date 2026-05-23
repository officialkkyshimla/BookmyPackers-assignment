import Lead from '../models/Lead';
import Provider from '../models/Provider';
import LeadAssignment from '../models/LeadAssignment';
import AllocationState from '../models/AllocationState';

/**
 * Fair allocation using round-robin
 * Gets the next provider in the rotation pool
 */
export async function getNextProviderForFairAllocation(service, poolProviders) {
  let state = await AllocationState.findOne({
    service,
    poolName: `${service}-pool`,
  });

  if (!state) {
    state = await AllocationState.create({
      service,
      poolName: `${service}-pool`,
      lastAssignedProviderIndex: 0,
      providers: poolProviders.map(p => ({
        providerNumber: p.providerNumber,
        _id: p._id,
      })),
    });
  }

  const nextIndex = (state.lastAssignedProviderIndex + 1) % poolProviders.length;
  const nextProvider = poolProviders[nextIndex];

  // Update state for next call
  state.lastAssignedProviderIndex = nextIndex;
  state.updatedAt = new Date();
  await state.save();

  return nextProvider;
}

/**
 * Get mandatory providers for a service
 */
function getMandatoryProviders(service) {
  const mandatoryMap = {
    'Service 1': [1], // Provider 1
    'Service 2': [5], // Provider 5
    'Service 3': [1, 4], // Provider 1 and 4
  };
  return mandatoryMap[service] || [];
}

/**
 * Get fair allocation pool for a service
 */
function getFairAllocationPool(service) {
  const poolMap = {
    'Service 1': [2, 3, 4],
    'Service 2': [6, 7, 8],
    'Service 3': [2, 3, 5, 6, 7, 8],
  };
  return poolMap[service] || [];
}

/**
 * Check if provider has available quota
 */
async function hasAvailableQuota(provider) {
  const remaining = provider.monthlyQuota - provider.leadsReceivedThisMonth;
  return remaining > 0;
}

/**
 * Assign lead to providers
 */
export async function assignLeadToProviders(lead) {
  const mandatoryProviderNumbers = getMandatoryProviders(lead.service);
  const fairPoolNumbers = getFairAllocationPool(lead.service);

  const assignedProviders = [];
  const mandatoryProviders = [];
  let fairPoolProviders = [];

  // Fetch all providers
  const allProviders = await Provider.find({});
  const providerMap = new Map(allProviders.map(p => [p.providerNumber, p]));

  // Collect mandatory providers
  for (const providerNum of mandatoryProviderNumbers) {
    const provider = providerMap.get(providerNum);
    if (provider && (await hasAvailableQuota(provider))) {
      mandatoryProviders.push(provider);
    }
  }

  // Collect available fair pool providers
  for (const providerNum of fairPoolNumbers) {
    const provider = providerMap.get(providerNum);
    if (provider && (await hasAvailableQuota(provider)) &&
        !mandatoryProviders.some(p => p._id.equals(provider._id))) {
      fairPoolProviders.push(provider);
    }
  }

  // Assign mandatory providers
  for (const provider of mandatoryProviders) {
    const existingAssignment = await LeadAssignment.findOne({
      lead: lead._id,
      provider: provider._id,
    });

    if (!existingAssignment) {
      await LeadAssignment.create({
        lead: lead._id,
        provider: provider._id,
        service: lead.service,
        assignmentType: 'mandatory',
      });

      provider.leadsReceivedThisMonth += 1;
      await provider.save();
      assignedProviders.push(provider._id);
    }
  }

  // Calculate remaining slots needed
  let slotsNeeded = 3 - assignedProviders.length;

  // Assign remaining slots fairly
  while (slotsNeeded > 0 && fairPoolProviders.length > 0) {
    const nextProvider = await getNextProviderForFairAllocation(
      lead.service,
      fairPoolProviders
    );

    // Verify provider still has quota
    const updatedProvider = await Provider.findById(nextProvider._id);
    if (updatedProvider && (await hasAvailableQuota(updatedProvider))) {
      const existingAssignment = await LeadAssignment.findOne({
        lead: lead._id,
        provider: nextProvider._id,
      });

      if (!existingAssignment) {
        await LeadAssignment.create({
          lead: lead._id,
          provider: nextProvider._id,
          service: lead.service,
          assignmentType: 'fair',
        });

        updatedProvider.leadsReceivedThisMonth += 1;
        await updatedProvider.save();
        assignedProviders.push(nextProvider._id);
        slotsNeeded -= 1;
      }
    }

    // Remove provider from pool if no quota
    if (!updatedProvider || !(await hasAvailableQuota(updatedProvider))) {
      fairPoolProviders = fairPoolProviders.filter(
        p => !p._id.equals(nextProvider._id)
      );
    }
  }

  // Update lead status
  lead.assignedProviders = assignedProviders;
  lead.status = 'assigned';
  await lead.save();

  return assignedProviders;
}

/**
 * Initialize allocation state for all services
 */
export async function initializeAllocationStates() {
  const services = ['Service 1', 'Service 2', 'Service 3'];

  for (const service of services) {
    const poolNumbers = getFairAllocationPool(service);
    const providers = await Provider.find({
      providerNumber: { $in: poolNumbers },
    });

    let state = await AllocationState.findOne({
      service,
      poolName: `${service}-pool`,
    });

    if (!state) {
      await AllocationState.create({
        service,
        poolName: `${service}-pool`,
        lastAssignedProviderIndex: 0,
        providers: providers.map(p => ({
          providerNumber: p.providerNumber,
          _id: p._id,
        })),
      });
    }
  }
}
